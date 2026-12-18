
(function(){
'use strict';

/* =========================================================
   工具
   ========================================================= */
const $ = (sel, root) => (root || document).querySelector(sel);
const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const NOW = '2026-11-04 12:00';
function toast(msg, type) {
  const wrap = $('#toastWrap');
  const el = document.createElement('div');
  el.className = 'toast ' + (type || 'success');
  el.innerHTML = '<span class="t-ico">' + (type === 'error' ? '!' : type === 'info' ? 'i' : '✓') + '</span><span>' + esc(msg) + '</span>';
  wrap.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .2s'; setTimeout(() => el.remove(), 220); }, 2600);
}

/* ---------- 封面 / 背景 SVG（内联 data URI，无外部依赖） ---------- */
const ART_PALETTES = [
  ['#1e3a5f', '#3f7d8c', '#a8d8c8'], ['#4a3b2a', '#a8895b', '#e2d3b3'],
  ['#25324a', '#4a6785', '#9db4c9'], ['#1f3340', '#356b72', '#7fb8a8'],
  ['#2c2140', '#6b4a7a', '#c9a7d6'], ['#3b2a26', '#8a5a44', '#d9a77c'],
  ['#173042', '#2f6f8a', '#8fd0e0'], ['#302a1c', '#7a6a3a', '#d9c77c'],
  ['#221b36', '#4b3e78', '#a89bd9'], ['#1c2b26', '#3f6b55', '#a8d8b8'],
  ['#2b1f2f', '#7a4a5e', '#d9a7b4'], ['#1b2a4a', '#3d6d8f', '#8fc5b0']
];
function artSVG(idx, w, h) {
  const p = ART_PALETTES[idx % ART_PALETTES.length];
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 240 240" preserveAspectRatio="xMidYMid slice">'
    + '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + p[0] + '"/><stop offset=".58" stop-color="' + p[1] + '"/><stop offset="1" stop-color="' + p[2] + '"/></linearGradient>'
    + '<radialGradient id="m" cx="35%" cy="30%" r="60%"><stop offset="0" stop-color="#ffffff" stop-opacity=".85"/><stop offset=".55" stop-color="#ffffff" stop-opacity=".16"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient></defs>'
    + '<rect width="240" height="240" fill="url(#g)"/><circle cx="120" cy="112" r="62" fill="url(#m)"/>'
    + '<circle cx="86" cy="66" r="2" fill="#fff" opacity=".8"/><circle cx="168" cy="82" r="1.5" fill="#fff" opacity=".65"/>'
    + '<circle cx="152" cy="48" r="1" fill="#fff" opacity=".5"/><path d="M0 186 Q60 160 120 182 T240 176 V240 H0 Z" fill="#000" opacity=".18"/></svg>';
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}
function art(idx) { return artSVG(idx, 240, 240); }          // 1:1
function art34(idx) { return artSVG(idx, 270, 360); }         // 3:4 竖版
function art54(idx) { return artSVG(idx, 320, 256); }         // 5:4 横版
function bgArt(idx) {
  const p = ART_PALETTES[idx % ART_PALETTES.length];
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="640" viewBox="0 0 360 640">'
    + '<defs><linearGradient id="g" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#0b1528"/><stop offset=".45" stop-color="' + p[0] + '"/><stop offset="1" stop-color="' + p[1] + '"/></linearGradient>'
    + '<radialGradient id="moon" cx="70%" cy="20%" r="30%"><stop offset="0" stop-color="#f7edc8" stop-opacity=".95"/><stop offset=".5" stop-color="#f7edc8" stop-opacity=".25"/><stop offset="1" stop-color="#f7edc8" stop-opacity="0"/></radialGradient></defs>'
    + '<rect width="360" height="640" fill="url(#g)"/><rect width="360" height="300" fill="url(#moon)"/>'
    + '<g fill="#fff" opacity=".75"><circle cx="42" cy="90" r="1.6"/><circle cx="120" cy="56" r="1"/><circle cx="250" cy="120" r="1.4"/><circle cx="310" cy="60" r="1"/><circle cx="180" cy="158" r="1.2"/></g>'
    + '<path d="M0 420 Q90 380 180 408 T360 396 V640 H0 Z" fill="#050b16" opacity=".55"/></svg>';
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}
/* =========================================================
   基础字典
   ========================================================= */
const TYPES = ['白噪音', '助眠冥想', '睡前故事', '钵音疗愈', '深睡眠脑波', '舒眠音乐'];
const EFFECTS = ['快速入睡', '提升深睡', '舒缓心绪', '遮蔽杂音', '放松身体', '陪伴入眠', '专注'];
const LEGACY_TYPES = ['助眠冥想', '舒眠音乐', '睡前故事', '钵音疗愈', '深睡眠脑波', '白噪音'];
const LEGACY_SUBTYPES = {
  '助眠冥想': ['快速入睡', '新手入门', '可视化冥想', '呼吸觉察', '身体扫描'],
  '舒眠音乐': ['轻柔钢琴', '雨声音乐', '竖琴', '摇篮曲', '氛围音乐', '轻柔器乐'],
  '睡前故事': ['晚安电台', '宝宝哄睡', '哄睡放松'],
  '钵音疗愈': [],
  '深睡眠脑波': ['深睡Delta波', '专注Theta波', '专注Beta波', '减压Alpha波', '疗愈频率'],
  '白噪音': ['课堂', '雨声', '哄睡', '大自然声', '城市', '沉浸音效', '生活之声', '动物', '电子噪音']
};
const BRAIN_SUB_MAP = {
  '深度睡眠': '深睡Delta波', 'Delta波': '深睡Delta波', '深睡Delta波': '深睡Delta波',
  'Theta波': '专注Theta波', 'Beta波': '专注Beta波', 'Alpha波': '减压Alpha波',
  '疗愈频率': '疗愈频率'
};
const AID_SUB_MAP = { '正念冥想': '可视化冥想', '情绪安抚': '呼吸觉察' };
const LEGACY_TYPE_COMPAT = { '白噪音': '白噪音', '助眠冥想': '助眠冥想', '睡前故事': '睡前故事', '深睡眠脑波': '深睡眠脑波', '舒眠音乐': '舒眠音乐', '钵音疗愈': '钵音疗愈', '沉浸式哄睡': '沉浸式哄睡' };
const PERMISSIONS = ['免费', 'VIP', 'SVIP'];
const FEATURED_SLOT = { '白噪音': '精选混音', '舒眠音乐': '精选音乐', '睡前故事': '精选故事', '钵音疗愈': '精选钵音' };
function featuredSlotsFor(type) { return [FEATURED_SLOT[type] || '精选音频']; }
const LONG_INTRO = '给今晚留一段安静的时间。深度放松脑波陪你放慢节奏，让身体与情绪慢慢安定下来。选择一个舒适的姿势，轻轻闭上眼睛，把注意力带回自己的呼吸。不用刻意追求某种状态，只需跟随声音，感受此刻的安静。';

/* =========================================================
   示例数据
   ========================================================= */
let CONTENT = [
  { id: 529, name: '深度放松', type: '深睡眠脑波', sub: '深度睡眠', kind: 'single', cover34: art34(11), cover11: art(11), introBg: art54(11), recBg: art54(4), introTitle: '深度放松｜让大脑慢下来，进入深睡', introBody: LONG_INTRO, effectMain: '提升深睡', permission: 'VIP', status: 'on', newDate: '2026-11-01', sort: 0, sku: 'SKU20261029001', audioUrl: 'https://cdn.navolove.com/resource/sleep/uploads/202410/66dabd99e98bb.mp3', audioDuration: '12:30', trialDuration: '03:00', color: '#A8B5A2', seriesItems: [], topFeatured: true, homeFeatured: true },
  { id: 528, name: '432Hz–深度睡眠', type: '深睡眠脑波', sub: '深睡Delta波', kind: 'single', cover34: art34(6), cover11: art(6), introBg: art54(6), recBg: art54(7), introTitle: '', introBody: '432Hz 深度睡眠脑波，帮助思绪慢慢安静，身体进入更深的放松状态。', effectMain: '提升深睡', permission: 'SVIP', status: 'on', newDate: '2026-10-28', sort: 13, sku: 'SKU20261028002', audioUrl: 'https://cdn.navolove.com/resource/sleep/uploads/202410/432hz.mp3', audioDuration: '15:00', trialDuration: '03:00', color: '', seriesItems: [], topFeatured: false, homeFeatured: false },
  { id: 527, name: '助眠冥想：晚间感恩', type: '助眠冥想', sub: '情绪安抚', kind: 'single', cover34: art34(1), cover11: art(1), introBg: art54(3), recBg: art54(5), introTitle: '', introBody: '在睡前用几分钟回顾今天值得感谢的小事，让情绪平稳落地，带着暖意入睡。', effectMain: '舒缓心绪', permission: '免费', status: 'on', newDate: '2026-10-26', sort: 21, sku: '', audioUrl: 'https://cdn.navolove.com/resource/sleep/uploads/202410/gratitude.mp3', audioDuration: '10:00', trialDuration: '', color: '', seriesItems: [], topFeatured: true, homeFeatured: true },
  { id: 526, name: '雨林鸟鸣', type: '白噪音', sub: '动物', kind: 'single', cover34: art34(3), cover11: art(3), introBg: null, recBg: art54(1), introTitle: '', introBody: '', effectMain: '遮蔽杂音', permission: '免费', status: 'on', newDate: '2026-10-25', sort: 21, sku: '', audioUrl: 'https://cdn.navolove.com/resource/sleep/uploads/202410/rainforest.mp3', audioDuration: '20:00', trialDuration: '', color: '#A8B5A2', seriesItems: [], topFeatured: true, homeFeatured: false },
  { id: 525, name: '空山鹤鸣', type: '白噪音', sub: '动物', kind: 'single', cover34: art34(0), cover11: art(0), introBg: null, recBg: art54(2), introTitle: '', introBody: '', effectMain: '遮蔽杂音', permission: '免费', status: 'on', newDate: '2026-10-24', sort: 21, sku: '', audioUrl: 'https://cdn.navolove.com/resource/sleep/uploads/202410/crane.mp3', audioDuration: '18:00', trialDuration: '', color: '#C7A8D9', seriesItems: [], topFeatured: false, homeFeatured: false },
  { id: 524, name: '蝴蝶振翅', type: '白噪音', sub: '动物', kind: 'single', cover34: art34(10), cover11: art(10), introBg: null, recBg: art54(6), introTitle: '', introBody: '', effectMain: '遮蔽杂音', permission: '免费', status: 'on', newDate: '2026-10-22', sort: 21, sku: '', audioUrl: 'https://cdn.navolove.com/resource/sleep/uploads/202410/butterfly.mp3', audioDuration: '16:00', trialDuration: '', color: '#5E3F5E', seriesItems: [], topFeatured: false, homeFeatured: false },
  { id: 523, name: '羊群漫步', type: '白噪音', sub: '课堂', kind: 'single', cover34: art34(9), cover11: art(9), introBg: null, recBg: art54(8), introTitle: '', introBody: '', effectMain: '遮蔽杂音', permission: '免费', status: 'on', newDate: '2026-10-20', sort: 21, sku: '', audioUrl: 'https://cdn.navolove.com/resource/sleep/uploads/202410/sheep.mp3', audioDuration: '22:00', trialDuration: '', color: '#7FB77E', seriesItems: [], topFeatured: false, homeFeatured: false },
  { id: 522, name: '查查拉卡鸟', type: '白噪音', sub: '动物', kind: 'single', coverBroken: true, cover34: art34(2), cover11: art(2), introBg: null, recBg: art54(9), introTitle: '', introBody: '', effectMain: '遮蔽杂音', permission: '免费', status: 'off', newDate: '2026-10-18', sort: 21, sku: '', audioUrl: 'https://cdn.navolove.com/resource/sleep/uploads/202410/bird.mp3', audioDuration: '14:00', trialDuration: '', color: '#4FA37C', seriesItems: [], topFeatured: false, homeFeatured: false },
  { id: 521, name: '星星小卖部', type: '睡前故事', sub: '宝宝哄睡', kind: 'single', cover34: art34(5), cover11: art(5), introBg: art54(5), recBg: art54(10), introTitle: '星星小卖部｜把今晚的梦留给孩子', introBody: '森林深处有一家只在夜里营业的小卖部，货架上摆满了星星、云朵和软软的梦。今晚，小狐狸想买一颗最亮的星星带回家……', effectMain: '陪伴入眠', permission: 'VIP', status: 'on', newDate: '2026-10-16', sort: 21, sku: 'SKU20261016003', audioUrl: 'https://cdn.navolove.com/resource/sleep/uploads/202410/story1.mp3', audioDuration: '12:00', trialDuration: '02:00', color: '', seriesItems: [], topFeatured: true, homeFeatured: true },
  { id: 520, name: '绿野仙踪', type: '睡前故事', sub: '宝宝哄睡', kind: 'single', cover34: art34(9), cover11: art(9), introBg: null, recBg: art54(6), introTitle: '', introBody: '', effectMain: '陪伴入眠', permission: '免费', status: 'on', newDate: '2026-10-15', sort: 21, sku: '', audioUrl: 'https://cdn.navolove.com/resource/sleep/uploads/202410/story2.mp3', audioDuration: '14:00', trialDuration: '', color: '', seriesItems: [], topFeatured: true, homeFeatured: false },
  { id: 519, name: '钵音静心', type: '钵音疗愈', sub: '静心·钵铃', kind: 'series', cover34: art34(7), cover11: art(7), introBg: art54(7), recBg: art54(0), introTitle: '钵音静心｜21 天颂钵练习', introBody: '以颂钵与钵铃的泛音为引导，配合呼吸，让身体逐渐沉静下来。适合睡前或午休时练习。', effectMain: '舒缓心绪', permission: 'SVIP', status: 'on', newDate: '2026-10-12', sort: 21, sku: 'SKU20261012004', audioUrl: 'https://cdn.navolove.com/resource/sleep/uploads/202410/bowl_intro.mp3', audioDuration: '05:00', trialDuration: '03:00', color: '', seriesItems: [
    { source: 'upload', audio: 'https://cdn.navolove.com/resource/sleep/uploads/202410/bowl_01.mp3', contentId: '', name: '第 1 天：静心入门', duration: '12:00', trial: '03:00' },
    { source: 'contentId', audio: '', contentId: '526', name: '雨林鸟鸣（复用内容）', duration: '20:00', trial: '' },
    { source: 'upload', audio: 'https://cdn.navolove.com/resource/sleep/uploads/202410/bowl_03.mp3', contentId: '', name: '第 3 天：身体扫描', duration: '16:00', trial: '' }
  ], topFeatured: false },
  { id: 501, name: '21天睡眠改善计划', type: '助眠冥想', sub: '新手入门', kind: 'series', cover34: art34(2), cover11: art(2), introBg: art54(2), recBg: art54(8), introTitle: '21天睡眠改善计划｜从入睡到深睡', introBody: '连续 21 天，用呼吸、身体扫描与睡前练习，逐步把入睡变成一件可以练习的事。每天 10–15 分钟，跟着音频完成即可。', effectMain: '舒缓心绪', permission: 'SVIP', status: 'on', newDate: '2026-11-02', sort: 5, sku: 'SKU20261102010', audioUrl: '', audioDuration: '', trialDuration: '', color: '', seriesItems: [
    { source: 'upload', audio: 'https://cdn.navolove.com/resource/sleep/uploads/202410/plan_day1.mp3', contentId: '', name: '第 1 天：认识你的睡眠', duration: '12:00', trial: '03:00' },
    { source: 'contentId', audio: '', contentId: '527', name: '第 2 天：晚间感恩（复用）', duration: '10:00', trial: '03:00' },
    { source: 'upload', audio: 'https://cdn.navolove.com/resource/sleep/uploads/202410/plan_day3.mp3', contentId: '', name: '第 3 天：身体扫描', duration: '15:00', trial: '' }
  ], topFeatured: true },
  { id: 502, name: '修复深睡眠', type: '深睡眠脑波', sub: '深度睡眠', kind: 'series', cover34: art34(4), cover11: art(4), introBg: art54(4), recBg: art54(9), introTitle: '修复深睡眠｜把深睡找回来', introBody: '从脑波引导到身体放松，用 2 周时间重建稳定深睡节律。适合长期浅睡、易醒人群，建议睡前固定时间收听。', effectMain: '提升深睡', permission: 'VIP', status: 'on', newDate: '2026-10-30', sort: 6, sku: 'SKU20261030011', audioUrl: '', audioDuration: '', trialDuration: '', color: '', seriesItems: [
    { source: 'upload', audio: 'https://cdn.navolove.com/resource/sleep/uploads/202410/deep_day1.mp3', contentId: '', name: '深睡引导：身体下沉', duration: '20:00', trial: '03:00' },
    { source: 'contentId', audio: '', contentId: '528', name: '432Hz 深度睡眠（复用）', duration: '15:00', trial: '03:00' }
  ], topFeatured: false },
  { id: 503, name: '7 天正念冥想入门', type: '助眠冥想', sub: '正念冥想', kind: 'series', cover34: art34(6), cover11: art(6), introBg: art54(6), recBg: art54(10), introTitle: '7 天正念冥想入门｜每天 10 分钟', introBody: '从呼吸觉察开始，逐步练习身体扫描与情绪观察，让睡前的大脑慢下来。零基础可跟练。', effectMain: '舒缓心绪', permission: '免费', status: 'on', newDate: '2026-10-27', sort: 7, sku: '', audioUrl: '', audioDuration: '', trialDuration: '', color: '', seriesItems: [
    { source: 'upload', audio: 'https://cdn.navolove.com/resource/sleep/uploads/202410/mind_day1.mp3', contentId: '', name: '第 1 天：呼吸练习', duration: '08:00', trial: '' },
    { source: 'upload', audio: 'https://cdn.navolove.com/resource/sleep/uploads/202410/mind_day2.mp3', contentId: '', name: '第 2 天：正念静坐', duration: '10:00', trial: '' }
  ], topFeatured: false },
  { id: 518, name: '夜行蝙蝠', type: '白噪音', sub: '动物', kind: 'single', cover34: null, cover11: null, introBg: null, recBg: art54(11), introTitle: '', introBody: '', effectMain: '遮蔽杂音', permission: '免费', status: 'on', newDate: '2026-10-10', sort: 21, sku: '', audioUrl: 'https://cdn.navolove.com/resource/sleep/uploads/202410/bat.mp3', audioDuration: '16:00', trialDuration: '', color: '#5FA8D3', seriesItems: [], topFeatured: false, homeFeatured: false }
];

// 数据规范化：单曲首页精选默认值；系列课每个音频补两张封面（1:1 / 5:4）
CONTENT.forEach(function (c) {
  if (c.kind !== 'series') {
    if (typeof c.homeFeatured !== 'boolean') c.homeFeatured = false;
  } else {
    (c.seriesItems || []).forEach(function (it, i) {
      if (!it.cover11) it.cover11 = art((i + 3) % ART_PALETTES.length);
    });
  }
});

// 旧课程类型 + 小分类（旧值同步映射到新名称）
CONTENT.forEach(function (c) {
  c.legacyType = LEGACY_TYPES.indexOf(c.type) >= 0 ? c.type : (LEGACY_TYPE_COMPAT[c.type] || '白噪音');
  const subs = LEGACY_SUBTYPES[c.legacyType] || [];
  let cur = c.legacySub || c.sub || '';
  if (c.legacyType === '深睡眠脑波') cur = BRAIN_SUB_MAP[cur] || cur;
  if (c.legacyType === '助眠冥想') cur = AID_SUB_MAP[cur] || cur;
  if (!subs.length) {
    c.legacySub = '';
  } else if (cur && subs.indexOf(cur) >= 0) {
    c.legacySub = cur;
  } else {
    c.legacySub = subs[0];
  }
});

// 白噪音：是否精选=是 → 精选白噪音头部（白噪音封面 + 2–7 条音频）；否则普通白噪音
CONTENT.forEach(function (c, ci) {
  if (c.kind !== 'single' || c.legacyType !== '白噪音') return;
  if (!c.icon) c.icon = art(ci % ART_PALETTES.length);
  if (c.id === 523) {
    c.topFeatured = true;
    if (!c.refTracks || !c.refTracks.length) {
      c.refTracks = [526, 518].map(function (id) {
        const r = CONTENT.find(function (x) { return x.id === id; });
        return r ? { contentId: r.id, name: r.name, duration: r.audioDuration || '' } : null;
      }).filter(Boolean);
    }
    if (!c.wnCover && c.cover11) c.wnCover = c.cover11;
  } else {
    c.topFeatured = false;
  }
  (c.refTracks || []).forEach(function (t) {
    const r = CONTENT.find(function (x) { return x.id === t.contentId; });
    if (r) { t.name = r.name; t.duration = r.audioDuration || ''; }
  });
});

// 旧字段 & 系列课章节（现有后台字段，保留并追加）
CONTENT.forEach(function (c) {
  if (c.legacyDesc == null) c.legacyDesc = c.introBody || '';
  if (c.legacyCover == null) c.legacyCover = c.cover11 || c.cover34 || null;
  if (c.isFree == null) c.isFree = c.permission === '免费';
  if (c.isNew == null) c.isNew = !!c.newDate;
  if (c.memberPlan == null) c.memberPlan = c.permission === 'SVIP' ? '年卡' : (c.permission === 'VIP' ? '月卡' : '无');
  if (c.memberPlan !== '有' && c.memberPlan !== '无') c.memberPlan = (c.memberPlan === '无' ? '无' : '有');
  if (c.featuredSort == null) c.featuredSort = 0;
  if (c.homeFeaturedSort == null) c.homeFeaturedSort = 0;
  if (!FEATURED_SLOT[c.legacyType]) c.topFeatured = false;
  if (c.legacyStatus == null) c.legacyStatus = c.status === 'on' ? '已上架' : '已下架';
  if (c.newEnd == null) c.newEnd = '';
  if (!c.chapters) c.chapters = [];
  if (c.kind === 'series' && !c.chapters.length && (c.seriesItems || []).length) {
    c.chapters = c.seriesItems.map(function (it, idx) {
      const cov = it.cover11 || c.cover11 || art(idx + 2);
      return {
        id: c.id * 100 + idx + 1,
        name: it.name || ('小课 ' + (idx + 1)),
        audioUrl: it.audio || 'https://cdn.navolove.com/resource/sleep/uploads/202410/chapter_' + idx + '.mp3',
        audioDuration: it.duration || '',
        cover: cov,
        isFree: (c.permission === '免费') ? '免费' : '付费',
        onlineDate: c.newDate || '',
        visible: '显示',
        sort: idx,
        cover11: it.cover11 || cov
      };
    });
  }
});

const RANK_INIT = [
  { id: 529, subtitle: '雨季助眠首选' }, { id: 528, subtitle: '深睡黑科技' }, { id: 527, subtitle: '睡前情绪安抚' },
  { id: 526, subtitle: '雨声白噪音' }, { id: 525, subtitle: '空山静心' }, { id: 524, subtitle: '蝴蝶振翅' },
  { id: 523, subtitle: '草原入梦' }, { id: 521, subtitle: '宝宝哄睡神器' }, { id: 520, subtitle: '今晚童话' },
  { id: 519, subtitle: '颂钵疗愈' }
];
let RANKING = RANK_INIT.map(r => ({ id: String(r.id), subtitle: r.subtitle }));

let SEARCH = [
  { id: 1, word: '睡前故事', suffix: 'hot', sort: 1, status: 'on', start: '', end: '' },
  { id: 2, word: '提升深睡', suffix: 'new', sort: 2, status: 'on', start: '', end: '' },
  { id: 3, word: '快速入睡', suffix: 'hot', sort: 3, status: 'on', start: '', end: '' },
  { id: 4, word: '焦虑', suffix: 'none', sort: 4, status: 'on', start: '', end: '' },
  { id: 5, word: '白噪音', suffix: 'none', sort: 5, status: 'off', start: '', end: '' }
];

// 混音配置（封面 + 2–7 条已启用普通白噪音）
let MIXES = [
  { id: 'MIX001', cover: art(3), trackIds: [526, 524], effect: '遮蔽杂音', updated: '2026-11-10 18:20' },
  { id: 'MIX002', cover: art(7), trackIds: [525, 518], effect: '舒缓心绪', updated: '2026-11-08 11:05' },
  { id: 'MIX003', cover: art(1), trackIds: [526, 525, 524], effect: '提升深睡', updated: '2026-10-30 09:30' }
];
let mixSeed = 4;

/* =========================================================
   手动返款：字典与演示数据
   ========================================================= */
// 执行状态只有「未处理 / 返款成功」两个；审核在「手退款审核」处理，不计入执行状态
const MR_STATUS = [
  { key: 'open', label: '未处理', cls: 'tag-orange' },
  { key: 'success', label: '返款成功', cls: 'tag-green' }
];
const MR_ORDER_TYPE = ['21天挑战赛', '36天挑战赛', '普通订单'];
const MR_REFUND_REASONS = [
  '支付宝投诉',
  '七鱼用户反馈退款',
  '工商投诉',
  '黑猫投诉',
  '微信投诉',
  '用户电话',
  '邮件反馈',
  '其他'
];
// 订单状态三态：只有「未提交」的订单可以进入返款申请
const MR_ORDER_STATE = {
  '未提交': { cls: 'tag-blue' },
  '未处理': { cls: 'tag-orange' },
  '返款成功': { cls: 'tag-green' }
};
const MR_PAGE = 10;
const MR_USERS = { '31820457': '李海华', '40218833': '陈思远', '50913322': '周敏' };
// 演示订单库：输入 UID 后整批带出；refundable 为 0 表示该单不可返（未处理 / 返款成功）
const MR_ORDERS = [
  { orderNo: '2026102915334801', uid: '31820457', orderType: '21天挑战赛', orderState: '未提交', amount: 39, refundable: 39 },
  { orderNo: '2026102915334802', uid: '31820457', orderType: '普通订单', orderState: '未提交', amount: 49, refundable: 49 },
  { orderNo: '2026102517439022', uid: '31820457', orderType: '普通订单', orderState: '未提交', amount: 15.8, refundable: 15.8 },
  { orderNo: '2026102718065432', uid: '31820457', orderType: '普通订单', orderState: '返款成功', amount: 69, refundable: 0 },
  { orderNo: '2026102309511277', uid: '31820457', orderType: '21天挑战赛', orderState: '未处理', amount: 58, refundable: 0 },
  { orderNo: '2026102814220933', uid: '40218833', orderType: '36天挑战赛', orderState: '未提交', amount: 20, refundable: 20 },
  { orderNo: '2026102410556677', uid: '40218833', orderType: '普通订单', orderState: '未提交', amount: 38, refundable: 38 },
  { orderNo: '2026102015442233', uid: '40218833', orderType: '21天挑战赛', orderState: '返款成功', amount: 9.9, refundable: 0 },
  { orderNo: '2026102611047788', uid: '50913322', orderType: '36天挑战赛', orderState: '未提交', amount: 128, refundable: 128 },
  { orderNo: '2026102216114422', uid: '50913322', orderType: '普通订单', orderState: '未提交', amount: 199, refundable: 199 }
];
function mrOrdersOf(uid) { return MR_ORDERS.filter(function (o) { return o.uid === uid; }); }
let mrSeed = 19;
let MR_DATA = [
  { id: 'MR0018', orderNo: '2026102915334801', uid: '31820457', waterNo: '', amount: 39, alipayName: '李海华', alipayAccount: '138****6721', orderType: '21天挑战赛', status: 'open', submitter: '王琳', submitTime: '2026-11-02 15:41' },
  { id: 'MR0018', orderNo: '2026102915334802', uid: '31820457', waterNo: '', amount: 49, alipayName: '李海华', alipayAccount: '138****6721', orderType: '普通订单', status: 'open', submitter: '王琳', submitTime: '2026-11-02 15:41' },
  { id: 'MR0017', orderNo: '2026102814220933', uid: '40218833', waterNo: '2026110100073412', amount: 20, alipayName: '陈思远', alipayAccount: '159****3388', orderType: '36天挑战赛', status: 'open', submitter: '陈默', submitTime: '2026-11-01 14:35' },
  { id: 'MR0016', orderNo: '2026102718065432', uid: '31820457', waterNo: '2026110100093121', amount: 69, alipayName: '李海华', alipayAccount: '138****6721', orderType: '普通订单', status: 'success', submitter: '王琳', submitTime: '2026-10-31 18:12' },
  { id: 'MR0015', orderNo: '2026102611047788', uid: '50913322', waterNo: '2026103000218804', amount: 128, alipayName: '周敏', alipayAccount: '186****9012', orderType: '36天挑战赛', status: 'success', submitter: '陈默', submitTime: '2026-10-30 11:20' },
  { id: 'MR0014', orderNo: '2026102517439022', uid: '31820457', waterNo: '', amount: 15.8, alipayName: '李海华', alipayAccount: '138****6721', orderType: '普通订单', status: 'open', submitter: '王琳', submitTime: '2026-10-29 17:52' },
  { id: 'MR0013', orderNo: '2026102410556677', uid: '40218833', waterNo: '2026102700155203', amount: 38, alipayName: '陈思远', alipayAccount: '159****3388', orderType: '普通订单', status: 'success', submitter: '陈默', submitTime: '2026-10-27 10:59' },
  { id: 'MR0012', orderNo: '2026102319021145', uid: '31820457', waterNo: '', amount: 58, alipayName: '李海华', alipayAccount: '138****6721', orderType: '21天挑战赛', status: 'open', submitter: '王琳', submitTime: '2026-10-26 19:05' },
  { id: 'MR0011', orderNo: '2026102216114422', uid: '50913322', waterNo: '2026102500090771', amount: 199, alipayName: '周敏', alipayAccount: '186****9012', orderType: '普通订单', status: 'success', submitter: '陈默', submitTime: '2026-10-25 16:20' },
  { id: 'MR0010', orderNo: '2026102112338899', uid: '31820457', waterNo: '2026102400225518', amount: 29.9, alipayName: '李海华', alipayAccount: '138****6721', orderType: '普通订单', status: 'success', submitter: '王琳', submitTime: '2026-10-24 12:41' },
  { id: 'MR0009', orderNo: '2026102015442233', uid: '40218833', waterNo: '2026102300041129', amount: 9.9, alipayName: '陈思远', alipayAccount: '159****3388', orderType: '21天挑战赛', status: 'success', submitter: '陈默', submitTime: '2026-10-23 15:50' },
  { id: 'MR0008', orderNo: '2026101910226677', uid: '50913322', waterNo: '', amount: 49, alipayName: '周敏', alipayAccount: '186****9012', orderType: '普通订单', status: 'open', submitter: '王琳', submitTime: '2026-10-22 10:28' }
];

/* =========================================================
   全局状态
   ========================================================= */
const UI = {
  active: 'content',
  tabs: [{ key: 'content', title: '内容配置（新）' }],
  chapterId: null,
  featuredAudioId: null,
  sidebarOpen: true,
  filter: { name: '', kind: '', legacyType: '', status: '' },
  rankPreview: { tab: 'home', page: 0 },
  mr: { page: 1, filter: { orderNo: '', uid: '', status: 'open' } },
  challenge: { page: 1, filter: { id: '', title: '', status: '' } },
  obStrategy: { env: 'online', filter: { obType: '', userType: '', age: '', status: '', id: '', name: '', platform: '', channel: '' } },
  modal: null
};

/* =========================================================
   左侧菜单 / 顶栏 / 页签 / 路由
   ========================================================= */
const ICONS = {
  grid: '<svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="6" height="6" rx="1"/><rect x="11" y="3" width="6" height="6" rx="1"/><rect x="3" y="11" width="6" height="6" rx="1"/><rect x="11" y="11" width="6" height="6" rx="1"/></svg>',
  doc: '<svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M5 2.5h6.5L15 6v11.5H5z"/><path d="M11.5 2.5V6H15"/><path d="M7.5 9.5h5M7.5 12h5"/></svg>',
  rank: '<svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M4 16V9M10 16V4M16 16v-5"/></svg>',
  search: '<svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="9" cy="9" r="5.5"/><path d="M13.2 13.2L17 17"/></svg>',
  image: '<svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><rect x="3" y="4" width="14" height="12" rx="1.5"/><circle cx="7.5" cy="8.5" r="1.3"/><path d="M4 14l4-4 3 3 2-2 3 3"/></svg>',
  article: '<svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M4 3h9l3 3v11H4z"/><path d="M7 8h6M7 11h6M7 14h4"/></svg>',
  books: '<svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><rect x="3.5" y="3.5" width="5" height="13" rx="1"/><rect x="10" y="3.5" width="5" height="13" rx="1"/><path d="M5 6.5h2M11.5 6.5h2M5 13.5h2M11.5 13.5h2"/></svg>',
  moon: '<svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M15.5 12.5A6 6 0 0 1 7.5 4.5a6 6 0 1 0 8 8z"/></svg>',
  quote: '<svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M8 6.5c-2 .4-3.3 2-3.3 4.1 0 1.6 1 2.7 2.4 2.7 1.3 0 2.2-.9 2.2-2.1 0-1.2-.8-2-2-2-.2 0-.5 0-.7.1.2-1 1-1.8 2-2.1z"/><path d="M15.3 6.5c-2 .4-3.3 2-3.3 4.1 0 1.6 1 2.7 2.4 2.7 1.3 0 2.2-.9 2.2-2.1 0-1.2-.8-2-2-2-.2 0-.5 0-.7.1.2-1 1-1.8 2-2.1z"/></svg>',
  order: '<svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><rect x="4" y="3" width="12" height="14" rx="1"/><path d="M7 7h6M7 10h6M7 13h4"/></svg>',
  refund: '<svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3.4a6.6 6.6 0 1 0 6.6 6.6"/><path d="M7.6 1.9 10.2 3.5 8.5 5.9"/></svg>',
  payment: '<svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5.8 3.6 10 8.4l4.2-4.8"/><path d="M10 8.4v8.2"/><path d="M6.2 10.8h7.6"/><path d="M6.2 13.4h7.6"/></svg>',
  megaphone: '<svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M3.5 8.5v3h2.2l5.8 3.2V5.3L5.7 8.5H3.5z"/><path d="M12.5 7.6a2.4 2.4 0 0 1 0 4.8"/><path d="M6 11.8v3.4"/></svg>',
  chart: '<svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M3 16.5h14"/><path d="M5.5 16V10M10 16V5.5M14.5 16v-3.5"/></svg>',
  gear: '<svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="10" cy="10" r="2.6"/><path d="M10 3v2M10 15v2M3 10h2M15 10h2M5 5l1.5 1.5M13.5 13.5L15 15M15 5l-1.5 1.5M6.5 13.5L5 15"/></svg>',
  gift: '<svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><rect x="3.5" y="8" width="13" height="8.5" rx="1"/><path d="M3.5 11.4h13M10 8v8.5"/><path d="M10 8c-1-2.6-2.3-3.6-3.6-3S5 7.2 6.6 8M10 8c1-2.6 2.3-3.6 3.6-3S15 7.2 13.4 8"/></svg>',
  trophy: '<svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 3.5h7v4a3.5 3.5 0 0 1-7 0v-4z"/><path d="M6.5 5H4a1.5 1.5 0 0 0 0 3h2.5M13.5 5H16a1.5 1.5 0 0 1 0 3h-2.5"/><path d="M10 11v3.5M7 16.5h6"/></svg>',
  shield: '<svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3l6 2.5v4.5c0 3.7-2.5 6.3-6 7.5-3.5-1.2-6-3.8-6-7.5V5.5L10 3z"/><path d="M7.6 10.2l1.7 1.7 3.3-3.4"/></svg>',
  user: '<svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="10" cy="7" r="3"/><path d="M4.5 16.5c.8-3.1 2.9-4.6 5.5-4.6s4.7 1.5 5.5 4.6"/></svg>'
};
const SIDE_MENU = [
  { key: 'content-mgmt', label: '内容配置管理', icon: 'grid', open: true, children: [
    { key: 'courses', label: '课程配置', icon: 'books', open: true, children: [
      { key: 'content', label: '内容配置（新）', icon: 'doc' },
      { key: 'contentOld', label: '内容配置（旧）', icon: 'doc' },
      { key: 'mix', label: '混音配置', icon: 'doc' },
      { key: 'rank', label: '榜单配置', icon: 'rank' },
      { key: 'search', label: '搜索发现配置', icon: 'search' }
    ] },
    { key: 'article', label: '文章配置', icon: 'article' },
    { key: 'dream', label: '解梦配置', icon: 'moon' },
    { key: 'quote', label: '每日寄语', icon: 'quote' }
  ]},
  { key: 'orders', label: '订单管理', icon: 'order', open: true, children: [
    { key: 'orderQuery', label: '订单查询', icon: 'order' },
    { key: 'orderRefund', label: '退款查询', icon: 'refund' },
    { key: 'orderRefundAudit', label: '退款审核', icon: 'doc' },
    { key: 'orderManualAudit', label: '手退款审核', icon: 'refund' },
    { key: 'orderManualRefund', label: '手动返款', icon: 'payment' },
    { key: 'orderUnpaid', label: '下单未成单用户列表', icon: 'user' }
  ] },
  { key: 'ops', label: '运营配置', icon: 'megaphone', open: true, children: [
    { key: 'challengeRuleConfig', label: '挑战赛规则配置', icon: 'doc' },
    { key: 'skuConfig', label: 'SKU 配置', icon: 'order' },
    { key: 'challengeConfig', label: '挑战赛页面配置', icon: 'trophy' },
    { key: 'orderPopupCompliance', label: '下单弹窗合规控制', icon: 'shield' },
    { key: 'obStrategyConfig', label: 'OB 策略配置', icon: 'grid' },
    { key: 'adConfig', label: '广告配置', icon: 'megaphone' },
    { key: 'abTest', label: 'AB 测试配置', icon: 'chart' }
  ] },
  { key: 'stats', label: '数据统计', icon: 'chart' },
  { key: 'site', label: '站内功能配置', icon: 'gear' },
  { key: 'activity', label: '活动管理', icon: 'gift' },
  { key: 'users', label: '用户管理', icon: 'user', open: true, children: [
    { key: 'sleepRecord', label: '用户睡眠监测记录', icon: 'moon' }
  ] }
];
const PAGES = {
  content: { tab: '内容配置（新）', crumb: ['主页', '内容配置管理', '课程配置', '内容配置（新）'] },
  contentOld: { tab: '内容配置（旧）', crumb: ['主页', '内容配置管理', '课程配置', '内容配置（旧）'], placeholder: '内容配置（旧）' },
  mix: { tab: '混音配置', crumb: ['主页', '内容配置管理', '课程配置', '混音配置'] },
  rank: { tab: '榜单配置', crumb: ['主页', '内容配置管理', '课程配置', '榜单配置'] },
  search: { tab: '搜索发现配置', crumb: ['主页', '内容配置管理', '课程配置', '搜索发现配置'] },
  article: { tab: '文章配置', crumb: ['主页', '内容配置管理', '文章配置'], placeholder: '文章配置' },
  dream: { tab: '解梦配置', crumb: ['主页', '内容配置管理', '解梦配置'], placeholder: '解梦配置' },
  quote: { tab: '每日寄语', crumb: ['主页', '内容配置管理', '每日寄语'], placeholder: '每日寄语' },
  orderQuery: { tab: '订单查询', crumb: ['主页', '订单管理', '订单查询'], placeholder: '订单查询', note: '订单管理下仅补齐菜单与页签名称，页面功能不在本次原型范围。订单查询沿用现网能力。' },
  orderRefund: { tab: '退款查询', crumb: ['主页', '订单管理', '退款查询'], placeholder: '退款查询', note: '沿用现网退款查询。手动返款拆出独立入口后，本页订单行不再保留「手动退款」按钮。' },
  orderRefundAudit: { tab: '退款审核', crumb: ['主页', '订单管理', '退款审核'], placeholder: '退款审核', note: '沿用现网退款审核流程，本期不修改。' },
  orderManualAudit: { tab: '手退款审核', crumb: ['主页', '订单管理', '手退款审核'], placeholder: '手退款审核', note: '沿用现网手退款审核与支付宝打款流程；手动返款提交后的申请进入本页。' },
  orderManualRefund: { tab: '手动返款', crumb: ['主页', '订单管理', '手动返款'] },
  orderUnpaid: { tab: '下单未成单用户列表', crumb: ['主页', '订单管理', '下单未成单用户列表'], placeholder: '下单未成单用户列表', note: '沿用现网列表，本期不修改。' },
  challengeRuleConfig: { tab: '挑战赛规则配置', crumb: ['主页', '运营配置', '挑战赛规则配置'] },
  skuConfig: { tab: 'SKU 配置', crumb: ['主页', '运营配置', 'SKU 配置'] },
  challengeConfig: { tab: '挑战赛页面配置', crumb: ['主页', '运营配置', '挑战赛页面配置'] },
  orderPopupCompliance: { tab: '下单弹窗合规控制', crumb: ['主页', '运营配置', '下单弹窗合规控制'] },
  obStrategyConfig: { tab: 'OB 策略配置', crumb: ['主页', '运营配置', 'OB配置', 'OB 策略配置'] },
  adConfig: { tab: '广告配置', crumb: ['主页', '运营配置', '资源位配置', '广告配置'] },
  abTest: { tab: 'AB 测试配置', crumb: ['主页', '运营配置', '资源位配置', 'AB 测试配置'] },
  sleepRecord: { tab: '用户睡眠监测记录', crumb: ['主页', '用户管理', '用户睡眠监测记录'] }
};

function renderSidebar() {
  let html = '';
  SIDE_MENU.forEach(function (item) {
    if (item.children) {
      html += '<div class="menu-item' + (item.open ? ' open' : '') + '" data-group="' + item.key + '">' +
        '<span class="m-ico">' + ICONS[item.icon] + '</span><span>' + item.label + '</span>' +
        '<span class="m-caret">▾</span></div>';
      if (item.open) {
        item.children.forEach(function (child) {
          if (child.children) {
            html += '<div class="menu-child menu-parent' + (child.open ? ' open' : '') + '" data-subgroup="' + child.key + '"><span class="mc-ico">' + ICONS[child.icon] + '</span>' + esc(child.label) + '<span class="mc-arrow">▾</span></div>';
            if (child.open) {
              child.children.forEach(function (grand) {
                const gActive = UI.active === grand.key ? ' active' : '';
                html += '<div class="menu-grandchild' + gActive + '" data-nav="' + grand.key + '"><span class="mc-dot"></span>' + grand.label + '</div>';
              });
            }
            return;
          }
          const active = UI.active === child.key ? ' active' : '';
          html += '<div class="menu-child' + active + '" data-nav="' + child.key + '"><span class="mc-ico">' + ICONS[child.icon] + '</span>' + child.label + '</div>';
        });
      }
    } else {
      html += '<div class="menu-item" data-nav="' + item.key + '"><span class="m-ico">' + ICONS[item.icon] + '</span><span>' + item.label + '</span><span class="m-caret">▾</span></div>';
    }
  });
  $('#sidebar').innerHTML = html;
}
function renderTabs() {
  UI.tabs = UI.tabs.filter(function (t) { return !!PAGES[t.key]; });
  $('#tabbar').innerHTML = UI.tabs.map(function (t) {
    return '<span class="tab' + (t.key === UI.active ? ' active' : '') + '" data-tab-switch="' + t.key + '">' + esc(t.title) +
      '<span class="x" data-tab-close="' + t.key + '">×</span></span>';
  }).join('');
}
function renderBreadcrumb() {
  const meta = (UI.active === 'content' && UI.chapterId) ? { crumb: ['主页', '内容配置管理', '课程配置', '内容配置（新）', '系列课内容配置'] } : (UI.active === 'content' && UI.featuredAudioId) ? { crumb: ['主页', '内容配置管理', '课程配置', '内容配置（新）', '精选白噪音音频配置'] } : (PAGES[UI.active] || { crumb: ['主页'] });
  $('#breadcrumb').innerHTML = meta.crumb.map(function (c, i) {
    const last = i === meta.crumb.length - 1;
    return (i > 0 ? '<span class="sep">/</span>' : '') + (last ? '<b>' + esc(c) + '</b>' : esc(c));
  }).join('');
}
function openTab(key) {
  if (!PAGES[key]) return;
  if (!UI.tabs.some(function (t) { return t.key === key; })) UI.tabs.push({ key: key, title: PAGES[key].tab });
  UI.active = key;
}
function navigate(key) {
  if (!PAGES[key]) {
    const label = SIDE_MENU.find(function (m) { return m.key === key; });
    toast('「' + (label ? label.label : key) + '」不在本次原型范围', 'info');
    return;
  }
  if (key !== 'content') { UI.chapterId = null; UI.featuredAudioId = null; }
  openTab(key);
  renderSidebar();
  renderTabs();
  renderBreadcrumb();
  renderPage();
}
function renderPage() {
  const slot = $('#content');
  const key = UI.active;
  if (key === 'content') slot.innerHTML = UI.chapterId ? chapterPageHTML() : (UI.featuredAudioId ? featuredAudioPageHTML() : contentPageHTML());
  else if (key === 'mix') slot.innerHTML = mixPageHTML();
  else if (key === 'rank') slot.innerHTML = rankPageHTML();
  else if (key === 'search') slot.innerHTML = searchPageHTML();
  else if (key === 'orderManualRefund') slot.innerHTML = manualRefundPageHTML();
  else if (key === 'challengeRuleConfig') slot.innerHTML = challengeRulePageHTML();
  else if (key === 'skuConfig') slot.innerHTML = skuConfigPageHTML();
  else if (key === 'challengeConfig') slot.innerHTML = challengePageHTML();
  else if (key === 'orderPopupCompliance') slot.innerHTML = orderPopupCompliancePageHTML();
  else if (key === 'obStrategyConfig') slot.innerHTML = obStrategyPageHTML();
  else if (key === 'adConfig') slot.innerHTML = adConfigPageHTML();
  else if (key === 'abTest') slot.innerHTML = abTestPageHTML();
  else if (key === 'sleepRecord') slot.innerHTML = embedPageHTML(key);
  else slot.innerHTML = placeholderHTML(PAGES[key].placeholder, PAGES[key].note);
  slot.scrollTop = 0;
  if (key === 'content') { if (UI.chapterId) bindChapterPage(); else if (UI.featuredAudioId) bindFeaturedAudioPage(); else bindContentPage(); }
  if (key === 'mix') bindMixPage();
  if (key === 'rank') bindRankPage();
  if (key === 'search') bindSearchPage();
  if (key === 'orderManualRefund') bindManualRefundPage();
  if (key === 'challengeRuleConfig') bindChallengeRulePage();
  if (key === 'skuConfig') bindSkuConfigPage();
  if (key === 'challengeConfig') bindChallengePage();
  if (key === 'orderPopupCompliance') bindOrderPopupCompliancePage();
  if (key === 'obStrategyConfig') bindObStrategyPage();
  if (key === 'adConfig') bindAdConfigPage();
  if (key === 'abTest') bindAbTestPage();
  renderReviewNotes();
}
function placeholderHTML(name, note) {
  return '<div class="page"><div class="placeholder"><div class="ph-icon">⧉</div><h3>' + esc(name) + '</h3>' +
    '<p>' + esc(note || '该页面不在本次原型范围；本次原型覆盖：内容配置、榜单配置、搜索发现配置、页面素材配置。') + '</p></div></div>';
}

/* =========================================================
   内容配置：列表 / 筛选
   ========================================================= */
function mediaOf(m) {
  if (!m) return null;
  return (typeof m === 'string') ? { src: m, video: false } : m;
}
function thumbHTML(m, opts) {
  const o = opts || {};
  const media = mediaOf(m);
  if (!media || !media.src) {
    return o.broken ? '<div class="thumb broken">加载失败</div>' : '<div class="thumb empty">未配置</div>';
  }
  return '<div class="thumb ' + (o.cls || '') + '">' + (media.video
    ? '<video src="' + esc(media.src) + '" muted loop autoplay playsinline></video><span class="mini-badge">视频</span>'
    : '<img src="' + esc(media.src) + '" alt="">') + '</div>';
}
function introConfigured(item) {
  return (item.introBody && item.introBody.trim().length > 0) || !!mediaOf(item.introBg);
}
function coverState(item) {
  if (item.legacyType === '白噪音') {
    const ok = item.topFeatured ? mediaOf(item.wnCover) : mediaOf(item.icon);
    if (!ok) return 'missing';
    if (item.coverBroken) return 'broken';
    return 'normal';
  }
  if (!mediaOf(item.cover34) || !mediaOf(item.cover11)) return 'missing';
  if (item.coverBroken) return 'broken';
  return 'normal';
}
function itemSeries(item) { return item.kind === 'series'; }
function dash(v) { return v ? esc(String(v)) : '<span class="muted">—</span>'; }
function coverState(item) {
  if (item.legacyType === '白噪音') {
    const ok = item.topFeatured ? mediaOf(item.wnCover) : mediaOf(item.icon);
    return ok ? 'normal' : 'missing';
  }
  if (!mediaOf(item.cover34) || !mediaOf(item.cover11)) return 'missing';
  if (item.coverBroken) return 'broken';
  return 'normal';
}
function listCoverFor(item) {
  if (item.legacyType === '白噪音' && item.topFeatured) {
    if (mediaOf(item.wnCover)) return thumbHTML(item.wnCover);
    if (mediaOf(item.icon)) return thumbHTML(item.icon);
  }
  if (item.legacyType === '白噪音' && mediaOf(item.icon)) return thumbHTML(item.icon);
  if (mediaOf(item.cover11)) return thumbHTML(item.cover11);
  if (mediaOf(item.cover34)) return thumbHTML(item.cover34, { cls: 'thumb34' });
  return '<span class="tag tag-gray">未配置</span>';
}
function featuredMerge(item) {
  const t = !!item.topFeatured, h = !!item.homeFeatured;
  if (t && h) return '<span class="tag tag-teal">类型精选 + 推荐页精选</span>';
  if (t) return '<span class="tag tag-teal">类型精选</span>';
  if (h) return '<span class="tag tag-blue">推荐页精选</span>';
  return '<span class="muted">—</span>';
}
function contentRowHTML(item) {
  const isSeries = item.kind === 'series';
  const isFeaturedWhiteRow = item.legacyType === '白噪音' && item.topFeatured;
  const kindText = isFeaturedWhiteRow ? ('精选白噪音 · ' + ((item.refTracks || []).length) + ' 条音频') : (isSeries ? ('系列课 · ' + ((item.chapters || []).length) + ' 个小课') : '单课');
  const kindTagCls = isFeaturedWhiteRow ? 'tag-orange' : (isSeries ? 'tag-blue' : 'tag-gray');
  const permTag = item.permission === '免费' ? '<span class="tag tag-gray">免费</span>' : '<span class="tag tag-blue">' + esc(item.permission) + '</span>';
  return '<tr data-row-id="' + item.id + '">' +
    '<td class="mono">' + item.id + '</td>' +
    '<td><b>' + esc(item.name) + '</b></td>' +
    '<td><span class="tag ' + kindTagCls + '">' + kindText + '</span></td>' +
    '<td><span class="tag tag-dark">' + esc(item.legacyType) + '</span></td>' +
    '<td>' + (isFeaturedWhiteRow ? '<span class="muted">—</span>' : (item.legacySub ? '<span class="tag tag-gray">' + esc(item.legacySub) + '</span>' : '<span class="muted">—</span>')) + '</td>' +
    '<td>' + listCoverFor(item) + '</td>' +
    '<td>' + permTag + '</td>' +
    '<td>' + featuredMerge(item) + '</td>' +
    '<td>' + dash(item.legacyStatus) + '</td>' +
    '<td>' + item.sort + '</td>' +
    '<td><div class="ops"><a data-act="edit" data-id="' + item.id + '">编辑</a><a data-act="view" data-id="' + item.id + '">查看</a><a data-act="copy" data-id="' + item.id + '">复制</a></div></td>' +
    '</tr>';
}
function filterContent() {
  const f = UI.filter;
  return CONTENT.filter(function (item) {
    if (f.name && item.name.indexOf(f.name.trim()) < 0) return false;
    if (f.kind && item.kind !== f.kind) return false;
    if (f.legacyType && item.legacyType !== f.legacyType) return false;
    if (f.status) {
      const st = item.legacyStatus === '已上架' ? 'on' : 'off';
      if (st !== f.status) return false;
    }
    return true;
  });
}
function contentTableBodyHTML() {
  const rows = filterContent();
  if (!rows.length) return '<tr><td colspan="10"><div class="empty-tip">没有符合条件的内容，请调整筛选条件</div></td></tr>';
  return rows.map(contentRowHTML).join('');
}
function contentPageHTML() {
  const f = UI.filter;
  const opt = function (v, label, cur) { return '<option value="' + v + '"' + (cur === v ? ' selected' : '') + '>' + label + '</option>'; };
  return '<div class="page">' +
    '<div class="query-card">' +
      '<div class="qf" style="width:190px"><input type="text" id="f-name" placeholder="课程名称" value="' + esc(f.name) + '"></div>' +
      '<div class="qf" style="width:150px"><select id="f-kind">' + opt('', '课程分类：全部', f.kind) + opt('single', '单课', f.kind) + opt('series', '系列课', f.kind) + '</select></div>' +
      '<div class="qf" style="width:170px"><select id="f-legacy-type">' + opt('', '课程类型：全部', f.legacyType) + LEGACY_TYPES.map(function (t) { return opt(t, t, f.legacyType); }).join('') + '</select></div>' +
      '<div class="qf" style="width:140px"><select id="f-status">' + opt('', '状态：全部', f.status) + opt('on', '启用', f.status) + opt('off', '禁用', f.status) + '</select></div>' +
      '<div class="q-actions">' +
        '<button class="btn primary" data-act="content-search">搜索</button>' +
        '<button class="btn" data-act="content-reset">重置</button>' +
        '<button class="btn primary" data-act="content-add">＋ 添加内容</button>' +
      '</div>' +
    '</div>' +
    '<div class="card"><div class="card-head"><div class="card-title"><span class="bar"></span>内容配置列表 <span class="card-sub">共 <b id="contentTotal">' + filterContent().length + '</b> 条 · 单课/系列课共用列表；系列课点「查看」配置小课</span></div>' +
      '<div class="head-actions"><button class="btn sm" data-act="content-refresh">刷新</button></div></div>' +
      '<div class="table-wrap"><table class="grid" style="min-width:1080px"><colgroup>' +
        '<col style="width:56px"><col style="width:160px"><col style="width:120px"><col style="width:110px"><col style="width:95px"><col style="width:70px"><col style="width:72px"><col style="width:150px"><col style="width:76px"><col style="width:50px"><col style="width:120px">' +
      '</colgroup><thead><tr>' +
        '<th>课程ID</th><th>课程名称</th><th>课程分类</th><th>课程类型</th><th>小分类</th><th>封面</th><th>内容权限</th><th>精选</th><th>状态</th><th>类型排序</th><th>操作</th>' +
      '</tr></thead><tbody id="contentTbody">' + contentTableBodyHTML() + '</tbody></table></div>' +
      '<div class="pagination"><span>共 <b id="contentTotal2">' + filterContent().length + '</b> 条</span><div class="pager"><span class="page-btn active">1</span></div></div>' +
    '</div></div>';
}
function bindContentPage() {}
function refreshContentTable() {
  const tb = $('#contentTbody'); if (!tb) return;
  tb.innerHTML = contentTableBodyHTML();
  const t1 = $('#contentTotal'); if (t1) t1.textContent = filterContent().length;
  const t2 = $('#contentTotal2'); if (t2) t2.textContent = filterContent().length;
}
function currentSeries() { return CONTENT.find(function (c) { return c.id === UI.chapterId; }); }
function chapterRowsHTML(s) {
  if (!s.chapters || !s.chapters.length) return '<tr><td colspan="10"><div class="empty-tip">暂无小课，点击「添加小课」新增</div></td></tr>';
  return s.chapters.slice().sort(function (a, b) { return (a.sort || 0) - (b.sort || 0); }).map(function (ch, i) {
    return '<tr data-chapter-id="' + ch.id + '">' +
      '<td class="col-center">' + (i + 1) + '</td>' +
      '<td><b>' + esc(ch.name) + '</b></td>' +
      '<td><span class="mono">' + esc((ch.audioUrl || '').slice(0, 32)) + '</span></td>' +
      '<td>' + dash(ch.audioDuration) + '</td>' +
      '<td>' + (mediaOf(ch.cover11) ? thumbHTML(ch.cover11) : '<span class="tag tag-gray">未配置</span>') + '</td>' +
      '<td>' + dash(ch.isFree) + '</td>' +
      '<td>' + dash(ch.onlineDate) + '</td>' +
      '<td>' + dash(ch.visible) + '</td>' +
      '<td>' + (ch.sort == null ? 0 : ch.sort) + '</td>' +
      '<td><div class="ops"><a data-act="chapter-edit" data-i="' + i + '">编辑</a><a class="danger" data-act="chapter-del" data-i="' + i + '">删除</a></div></td>' +
      '</tr>';
  }).join('');
}
function chapterPageHTML() {
  const s = currentSeries();
  if (!s) { UI.chapterId = null; return contentPageHTML(); }
  return '<div class="page"><div class="card"><div class="card-head"><div class="card-title"><span class="bar"></span>系列课内容配置 · ' + esc(s.name) + ' <span class="card-sub">系列课：' + esc(s.name) + ' · 小课不进入内容配置主列表</span></div>' +
    '<div class="head-actions"><button class="btn sm" data-act="chapter-back">返回内容配置</button><button class="btn primary" data-act="chapter-add">＋ 添加小课</button></div></div>' +
    '<div class="table-wrap"><table class="grid"><colgroup><col style="width:56px"><col style="width:190px"><col style="width:250px"><col style="width:100px"><col style="width:96px"><col style="width:70px"><col style="width:110px"><col style="width:80px"><col style="width:56px"><col style="width:120px"></colgroup>' +
    '<thead><tr><th class="col-center">序号</th><th>小课名称</th><th>音视频地址</th><th>音视频时长</th><th>封面（1:1）</th><th>是否免费</th><th>上线时间</th><th>是否显示</th><th>排序</th><th>操作</th></tr></thead>' +
    '<tbody id="chapterTbody">' + chapterRowsHTML(s) + '</tbody></table></div>' +
    '<div class="pagination"><span>共 <b id="chapterTotal">' + (s.chapters || []).length + '</b> 个小课</span></div>' +
    '</div></div>';
}
function bindChapterPage() {}
function refreshChapterPage() {
  const s = currentSeries(); if (!s) return;
  const tb = $('#chapterTbody'); if (tb) tb.innerHTML = chapterRowsHTML(s);
  const t = $('#chapterTotal'); if (t) t.textContent = (s.chapters || []).length;
}

function openModal(opts) {
  UI.modal = Object.assign({}, opts.ctx || {}, { _opts: opts });
  const modal = $('#modal');
  modal.className = 'modal' + (opts.wide ? ' wide' : '');
  modal.innerHTML =
    '<div class="modal-head"><span class="modal-title">' + esc(opts.title) + '</span>' +
      '<button class="modal-close" data-act="modal-close" title="关闭">×</button></div>' +
    '<div class="modal-body">' + opts.body + '</div>' +
    (opts.footer ? '<div class="modal-foot">' + opts.footer + '</div>' : '');
  $('#modalOverlay').classList.remove('hidden');
  if (opts.onMount) opts.onMount();
  renderReviewNotes();
}
function closeModal() {
  UI.modal = null;
  $('#modalOverlay').classList.add('hidden');
  $('#modal').innerHTML = '';
  renderReviewNotes();
}
function tryCloseModal() {
  if (UI.modal && UI.modal.dirty && !window.confirm('关闭后已填写内容将不保存，是否关闭？')) return;
  closeModal();
}

/* =========================================================
   文件上传与预览
   ========================================================= */
const UPLOAD_LIMIT = {
  c34: { imgMax: 2, gifMax: 5, videoMax: 20, ratio: 3 / 4, ratioLabel: '3:4' },
  c11: { imgMax: 2, gifMax: 5, videoMax: 20, ratio: 1, ratioLabel: '1:1' },
  introBg: { imgMax: 3, gifMax: 5, videoMax: 20, ratio: 5 / 4, ratioLabel: '5:4' },
  recBg: { imgMax: 3, gifMax: 5, videoMax: 20, ratio: 5 / 4, ratioLabel: '5:4' },
  icon: { imgMax: 0.3, ratio: 1, ratioLabel: '1:1', types: ['image/png', 'image/svg+xml'], typeLabel: 'PNG / SVG' },
  wnCover: { imgMax: 2, gifMax: 5 },
  legacyCover: { imgMax: 2, gifMax: 5 },
  chapterCover: { imgMax: 0.2 },
  chapterCover11: { imgMax: 2, gifMax: 5, ratio: 1, ratioLabel: '1:1' },
  mixCover: { imgMax: 2, gifMax: 5 }
};
function fmtSize(b) { return b > 1024 * 1024 ? (b / 1024 / 1024).toFixed(1) + 'MB' : Math.round(b / 1024) + 'KB'; }
function checkRatio(w, h, limits) {
  if (!limits || !limits.ratio || !w || !h) return null;
  const actual = w / h;
  if (Math.abs(actual / limits.ratio - 1) > 0.03) {
    return '图片比例不符，需 ' + (limits.ratioLabel || '') + '（当前 ' + w + '×' + h + '）';
  }
  return null;
}
function readImageFile(file, maxMB, limits) {
  return new Promise(function (resolve, reject) {
    if (!/^image\//.test(file.type)) return reject('请选择图片文件（JPG / PNG / WebP / GIF）');
    if (limits && limits.types && limits.types.indexOf(file.type) < 0) return reject('仅支持 ' + (limits.typeLabel || '指定格式'));
    if (file.size > maxMB * 1024 * 1024) return reject('图片超过 ' + maxMB + 'MB 上限（当前 ' + fmtSize(file.size) + '）');
    const img = new Image();
    img.onload = function () {
      const ratioErr = checkRatio(img.naturalWidth, img.naturalHeight, limits);
      if (ratioErr) return reject(ratioErr);
      const reader = new FileReader();
      reader.onload = function () { resolve({ src: reader.result, video: false, name: file.name, size: file.size }); };
      reader.onerror = function () { reject('图片读取失败'); };
      reader.readAsDataURL(file);
    };
    img.onerror = function () { reject('图片解析失败'); };
    img.src = URL.createObjectURL(file);
  });
}
function readVideoFile(file, maxMB, limits) {
  return new Promise(function (resolve, reject) {
    if (file.type !== 'video/mp4') return reject('视频仅支持 MP4');
    if (file.size > maxMB * 1024 * 1024) return reject('视频超过 ' + maxMB + 'MB 上限（当前 ' + fmtSize(file.size) + '）');
    const url = URL.createObjectURL(file);
    const v = document.createElement('video');
    v.preload = 'metadata';
    v.onloadedmetadata = function () {
      if (v.duration && v.duration > 10.2) { URL.revokeObjectURL(url); return reject('视频时长需 ≤ 10 秒（当前 ' + v.duration.toFixed(1) + ' 秒）'); }
      const ratioErr = checkRatio(v.videoWidth, v.videoHeight, limits);
      if (ratioErr) { URL.revokeObjectURL(url); return reject(ratioErr); }
      resolve({ src: url, video: true, name: file.name, size: file.size });
    };
    v.onerror = function () { URL.revokeObjectURL(url); reject('视频读取失败'); };
    v.src = url;
  });
}
function handleUpload(file, limits) {
  if (!file) return Promise.reject('');
  const isGif = file.type === 'image/gif';
  if (file.type === 'video/mp4') return readVideoFile(file, limits.videoMax || 20, limits);
  if (isGif) return readImageFile(file, limits.gifMax || 5, limits);
  return readImageFile(file, limits.imgMax || 2, limits);
}
function renderUploadPreview(target) {
  const modal = UI.modal; if (!modal) return;
  const box = $('#up-' + target + '-preview');
  if (!box) return;
  const media = modal['upload_' + target];
  box.innerHTML = media
    ? (media.video
      ? '<video src="' + esc(media.src) + '" muted loop autoplay playsinline></video><span class="up-badge">视频预览</span>'
      : '<img src="' + esc(media.src) + '" alt=""><span class="up-badge">图片预览</span>')
    : ({ c34: '点击上传<br>3:4 竖版', c11: '点击上传<br>1:1 方形', introBg: '点击上传<br>5:4 横版', recBg: '点击上传<br>5:4 横版', icon: '点击上传<br>图标 PNG/SVG', wnCover: '点击上传<br>白噪音封面', legacyCover: '点击上传<br>封面图', chapterCover: '点击上传<br>小课封面', chapterCover11: '点击上传<br>1:1 封面', mixCover: '点击上传<br>混音封面' }[target] || '点击上传');
}
function bindUploadInput(target, limits, onDone) {
  const input = $('#up-' + target + '-input');
  if (!input) return;
  input.addEventListener('change', function () {
    const file = input.files && input.files[0];
    input.value = '';
    if (!file) return;
    handleUpload(file, limits).then(function (res) {
      UI.modal['upload_' + target] = res;
      UI.modal['upload_' + target] = res;
      renderUploadPreview(target);
      const nameEl = $('#up-' + target + '-name');
      if (nameEl) nameEl.textContent = res.name + ' · ' + fmtSize(res.size) + (res.video ? ' · 视频' : '');
      if (onDone) onDone(res);
      toast('已选择：' + res.name, 'info');
    }).catch(function (err) {
      if (err) toast(err, 'error');
    });
  });
}

/* =========================================================
   内容配置：添加 / 编辑弹窗
   ========================================================= */
function deepCopyContent(item) {
  return JSON.parse(JSON.stringify(item));
}
function emptyContent() {
  const idx = (CONTENT.length % LEGACY_TYPES.length);
  return {
    id: null, name: '', type: '深睡眠脑波', sub: 'Delta波', kind: 'single', cover34: null, cover11: null, introBg: null, recBg: null,
    introTitle: '', introBody: '', effectMain: '提升深睡', permission: 'VIP', status: 'on',
    newDate: '', sort: 0, sku: '', audioUrl: '', audioDuration: '', trialDuration: '', color: '',
    seriesItems: [], topFeatured: false, homeFeatured: false,
    legacyDesc: '', legacyCover: null, legacyType: '深睡眠脑波', legacySub: '深睡Delta波', isFree: false, isNew: false,
    memberPlan: '无', legacyStatus: '已上架', newEnd: '', chapters: [], refTracks: [], wnCover: null, icon: null, featuredSort: 0, homeFeaturedSort: 0
  };
}
function radio(name, value, current, disabled) {
  return '<label><input type="radio" name="' + name + '" value="' + esc(value) + '"' +
    (value === current ? ' checked' : '') + (disabled ? ' disabled' : '') + '>' + esc(value) + '</label>';
}
function optionList(arr, current) {
  return arr.map(function (v) { return '<option value="' + esc(v) + '"' + (v === current ? ' selected' : '') + '>' + esc(v) + '</option>'; }).join('');
}
function tagChip(text, cls) { return '<span class="tag ' + cls + '">' + esc(text) + '</span>'; }

/* ---------- 音频卡片预览 / 介绍页标签预览（实时） ---------- */
function updateAudioCardPreview() {
  if (!UI.modal || UI.modal.type !== 'content') return;
  const data = UI.modal.data;
  const coverEl = $('#acp-cover');
  if (!coverEl) return;
  const media = UI.modal.upload_c11 || mediaOf(data.cover11) || UI.modal.upload_c34 || mediaOf(data.cover34);
  if (media && media.src) {
    coverEl.classList.remove('is-empty');
    coverEl.innerHTML = media.video
      ? '<video src="' + esc(media.src) + '" muted loop autoplay playsinline></video>'
      : '<img src="' + esc(media.src) + '" alt="">';
  } else {
    coverEl.classList.add('is-empty');
    coverEl.innerHTML = '<span>封面待上传</span>';
  }
  const name = (($('#m-name') || {}).value || data.name || '').trim();
  $('#acp-name').textContent = name || '未命名内容';
  const type = (($('#modal input[name="m-legacy-type"]:checked') || {}).value) || data.legacyType || '';
  const sub = (($('#modal input[name="m-legacy-sub"]:checked') || {}).value) || data.legacySub || '';
  const main = ($('#m-effect-main') || {}).value || '';
  let tags = '';
  if (type) tags += tagChip(type, 'tag-dark');
  if (sub) tags += tagChip(sub, 'tag-gray');
  $('#acp-tags').innerHTML = tags;
  const effect = $('#acp-effect');
  if (effect) effect.innerHTML = '功效：<b>' + esc(main || '未选择') + '</b>';
}
function introTagList() {
  const permission = (($('#modal input[name="m-permission"]:checked') || {}).value) || '';
  const isSeries = !!(UI.modal && UI.modal.data && UI.modal.data.kind === 'series');
  const sub = isSeries ? '' : ((($('#modal input[name="m-legacy-sub"]:checked') || {}).value) || '');
  const main = ($('#m-effect-main') || {}).value || '';
  const tags = [];
  if (permission && permission !== '免费') tags.push({ text: permission, cls: 'tag-blue' });
  if (sub) tags.push({ text: sub, cls: 'tag-gray' });
  if (main) tags.push({ text: main, cls: 'tag-teal' });
  if (isSeries) tags.push({ text: '系列课', cls: 'tag-gray' });
  return tags.slice(0, 4);
}
function updateIntroTagPreview() {
  const box = $('#intro-tag-preview');
  if (!box) return;
  const tags = introTagList();
  box.innerHTML = tags.length ? tags.map(function (t) { return tagChip(t.text, t.cls); }).join('') : '<span class="muted">暂无可生成标签</span>';
  const perm = (($('#modal input[name="m-permission"]:checked') || {}).value) || '';
  const note = $('#itp-note');
  const isSeries = !!(UI.modal && UI.modal.data && UI.modal.data.kind === 'series');
  const rule = isSeries ? '收听权限 + 功效 + 系列课' : '收听权限 + 小分类 + 功效';
  if (note) note.textContent = (perm === '免费' ? '免费内容不展示权限标签；' : '') + '由' + rule + '自动生成，不可手填；最多展示 4 个，顺序固定。';
}
function updateFeaturedMap() {
  const box = $('#m-featured-map');
  if (!box) return;
  const type = (($('#modal input[name="m-legacy-type"]:checked') || {}).value) || '';
  const yes = (($('#modal input[name="m-featured"]:checked') || {}).value) === '是';
  const slot = FEATURED_SLOT[type] || '';
  if (!type) { box.textContent = '选择课程类型后自动显示归属精选位。'; return; }
  if (!slot) { box.innerHTML = '该课程类型无类型精选（仅可设置是否推荐页精选）。'; return; }
  box.innerHTML = yes
    ? '当前归属：<b>' + esc(type) + '</b> → ' + esc(slot) + '（开启后进入' + esc(slot) + '）'
    : '是否精选 = 否：不进入精选；该课程类型归属为 ' + esc(slot) + '。';
}
function updateContentPreviews() { updateAudioCardPreview(); updateIntroTagPreview(); updateFeaturedMap(); }

/* ---------- 系列课内容模块 ---------- */
function setFieldError(field, on) { const el = $('[data-field="' + field + '"]'); if (el) el.classList.toggle('has-error', !!on); }
function contentModalHTML(data, mode) {
  const ro = mode === 'view';
  const dis = ro ? ' disabled' : '';
  const isSeries = data.kind === 'series';
  const title = (mode === 'add' ? '添加内容' : mode === 'edit' ? '编辑内容' : '查看内容');
  const radioHtml = function (name, val, cur, label) { return radio(name, val, cur, ro) + '<span style="margin-right:14px"></span>'; };
  return {
    title: title, wide: true,
    body:
      '<div class="branch-tip" id="m-branch-tip"></div>' +
      /* 旧字段：基础信息 */
      '<div class="form-section"><div class="section-head"><span class="sec-bar"></span>基础信息（旧字段）<span class="sec-tip">现有后台字段，全部保留</span></div>' +
        '<div class="fgrid single-col">' +
          '<div class="fitem"><div class="label">课程ID</div><input type="text" value="' + (data.id == null ? '保存后自动生成' : data.id) + '" disabled></div>' +
          '<div class="fitem" data-field="name"><div class="label"><span class="req">*</span>课程名称</div><input type="text" id="m-name" maxlength="30" value="' + esc(data.name) + '"' + dis + '><div class="err-msg">请输入 2–30 个字符的课程名称</div></div>' +
          '<div class="fitem full" id="m-desc-item"><div class="label">课程描述</div><textarea id="m-legacy-desc" rows="3" placeholder="旧字段：课程描述"' + dis + '>' + esc(data.legacyDesc || '') + '</textarea></div>' +
          '<div class="fitem full" id="m-kind-item"><div class="label"><span class="req">*</span>课程分类</div><div class="radio-row" id="m-kind-row">' + radioHtml('m-kind', '单课', isSeries ? '系列课' : '单课', '单课') + radioHtml('m-kind', '系列课', isSeries ? '系列课' : '单课', '系列课') + '</div><div class="hint">系列课保存后在列表点「查看」进入系列课内容配置添加小课</div></div>' +
          '<div class="fitem full"><div class="label"><span class="req">*</span>课程类型</div><div class="radio-row" id="m-legacy-type-row">' + LEGACY_TYPES.map(function (t) { return radio('m-legacy-type', t, data.legacyType, ro); }).join('') + '</div></div>' +
          '<div class="fitem full" id="m-legacy-sub-item" data-field="legacySub"><div class="label"><span class="req">*</span>小分类</div><div class="radio-row" id="m-legacy-sub-row">' + (LEGACY_SUBTYPES[data.legacyType] || []).map(function (x) { return radio('m-legacy-sub', x, data.legacySub, ro); }).join('') + '</div><div class="err-msg">请选择小分类</div></div>' +
          '<div class="fitem" id="m-effect-item" data-field="effectMain"><div class="label"><span class="req">*</span>主功效</div><select id="m-effect-main"' + dis + '>' + optionList(EFFECTS, data.effectMain) + '</select><div class="err-msg">请选择主功效</div></div>' +
          '<div class="fitem" id="m-featured-item"><div class="label"><span class="req">*</span>是否精选</div><div class="radio-row">' + radio('m-featured', '是', data.topFeatured ? '是' : '否', ro) + radio('m-featured', '否', data.topFeatured ? '是' : '否', ro) + '</div><div class="hint" id="m-featured-map"></div></div>' +
          '<div class="fitem" id="m-home-featured-item"><div class="label"><span class="req">*</span>是否推荐页精选</div><div class="radio-row">' + radio('m-home-featured', '是', data.homeFeatured ? '是' : '否', ro) + radio('m-home-featured', '否', data.homeFeatured ? '是' : '否', ro) + '</div></div>' +
          '<div class="fitem" data-field="permission"><div class="label"><span class="req">*</span>内容权限</div><div class="radio-row" id="m-permission-row">' + PERMISSIONS.map(function (x) { return radio('m-permission', x, data.permission, ro); }).join('') + '</div></div>' +
          '<div class="fitem" id="m-isnew-item"><div class="label"><span class="req">*</span>是否上新</div><div class="radio-row">' + radioHtml('m-isnew', '是', data.isNew ? '是' : '否', '是') + radioHtml('m-isnew', '否', data.isNew ? '是' : '否', '否') + '</div></div>' +
          '<div class="fitem full" id="m-member-plan-item"><div class="label">会员计划</div><div class="radio-row">' + ['有', '无'].map(function (x) { return radio('m-member-plan', x, data.memberPlan === '有' ? '有' : '无', ro); }).join('') + '</div></div>' +
          '<div class="fitem full" id="m-legacy-status-item"><div class="label"><span class="req">*</span>课程状态</div><div class="radio-row">' + ['已上架', '已下架', '草稿'].map(function (x) { return radio('m-legacy-status', x, data.legacyStatus || '已上架', ro); }).join('') + '</div></div>' +
          '<div class="fitem" id="m-new-end-item"><div class="label">上新结束时间</div><input type="date" id="m-new-end" value="' + esc(data.newEnd || '') + '"' + dis + '></div>' +
          '<div class="fitem" id="m-sku-item"><div class="label">sku_id</div><input type="text" id="m-sku" value="' + esc(data.sku || '') + '"' + dis + '></div>' +
          '<div class="fitem" id="m-type-sort-item"><div class="label">类型排序</div><input type="number" id="m-sort" value="' + (data.sort == null ? 0 : data.sort) + '"' + dis + '><div class="hint">数字越小越靠前</div></div>' +
          '<div class="fitem" id="m-featured-sort-item" style="display:none"><div class="label">精选排序</div><input type="number" id="m-featured-sort" value="' + (data.featuredSort == null ? 0 : data.featuredSort) + '"' + dis + '><div class="hint">数字越小越靠前</div></div>' +
          '<div class="fitem" id="m-home-sort-item" style="display:none"><div class="label">首页精选排序</div><input type="number" id="m-home-featured-sort" value="' + (data.homeFeaturedSort == null ? 0 : data.homeFeaturedSort) + '"' + dis + '><div class="hint">数字越小越靠前</div></div>' +
        '</div></div>' +
      /* 旧字段：媒体文件（单课） */
      '<div class="form-section" id="m-media-section"><div class="section-head"><span class="sec-bar"></span>媒体文件（旧字段）<span class="sec-tip">单课：一条音视频；系列课在章节页配置小课</span></div>' +
        '<div class="fgrid">' +
          '<div class="fitem" data-field="audio"><div class="label"><span class="req">*</span>音视频地址</div><div style="display:flex;gap:8px"><input type="text" id="m-audio" value="' + esc(data.audioUrl || '') + '" placeholder="https://… .mp3 / .mp4"' + dis + '><button class="btn sm primary" data-act="pick-audio"' + (ro ? ' disabled' : '') + '>上传</button><input type="file" id="up-audio-input" accept="audio/*,video/mp4" hidden></div><div class="hint">支持 mp3 / mp4，上传后回填链接</div><div class="err-msg">请填写音视频地址</div></div>' +
          '<div class="fitem"><div class="label">音视频时长</div><input type="text" id="m-duration" value="' + esc(data.audioDuration || '') + '" placeholder="如 12:30"' + dis + '></div>' +
        '</div></div>' +
      /* 追加新字段：多比例封面 + 白噪音素材 */
      '<div class="form-section" id="m-cover-section"><div class="section-head"><span class="sec-bar"></span>多比例封面（新增字段）<span class="sec-tip" id="m-cover-tip">单曲：3:4/1:1/介绍页背景必填，今日推荐背景选填</span></div>' +
        '<div class="fgrid">' +
          '<div class="fitem" id="m-c34-item" data-field="cover34"><div class="label">列表封面（3:4）</div><div class="upload-box"><div class="up-preview cover34" id="up-c34-preview"></div><div class="up-meta"><div>选填，建议 900×1200；未上传前台用默认图</div><div class="up-actions"><button class="btn sm primary" data-act="pick-upload" data-target="c34"' + (ro ? ' disabled' : '') + '>选择文件</button><button class="btn sm" data-act="clear-upload" data-target="c34"' + (ro ? ' disabled' : '') + '>清除</button></div><div class="up-name" id="up-c34-name"></div></div><input type="file" id="up-c34-input" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4" hidden></div><div class="err-msg">请上传 3:4 列表封面</div></div>' +
          '<div class="fitem" id="m-c11-item" data-field="cover11"><div class="label">列表封面（1:1）</div><div class="upload-box"><div class="up-preview" id="up-c11-preview"></div><div class="up-meta"><div>选填，建议 1080×1080；未上传前台用默认图</div><div class="up-actions"><button class="btn sm primary" data-act="pick-upload" data-target="c11"' + (ro ? ' disabled' : '') + '>选择文件</button><button class="btn sm" data-act="clear-upload" data-target="c11"' + (ro ? ' disabled' : '') + '>清除</button></div><div class="up-name" id="up-c11-name"></div></div><input type="file" id="up-c11-input" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4" hidden></div><div class="err-msg">请上传 1:1 列表封面</div></div>' +
          '<div class="fitem" id="m-introBg-item" data-field="introBg"><div class="label">介绍页背景（5:4）</div><div class="upload-box"><div class="up-preview ratio54" id="up-introBg-preview"></div><div class="up-meta"><div>选填，建议 1440×1152；未上传前台用默认图</div><div class="up-actions"><button class="btn sm primary" data-act="pick-upload" data-target="introBg"' + (ro ? ' disabled' : '') + '>选择文件</button><button class="btn sm" data-act="clear-upload" data-target="introBg"' + (ro ? ' disabled' : '') + '>清除</button></div><div class="up-name" id="up-introBg-name"></div></div><input type="file" id="up-introBg-input" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4" hidden></div><div class="err-msg">请上传介绍页背景</div></div>' +
          '<div class="fitem" id="m-recBg-item"><div class="label">今日推荐背景（5:4）</div><div class="upload-box"><div class="up-preview ratio54" id="up-recBg-preview"></div><div class="up-meta"><div>选填，建议 1440×1152</div><div class="up-actions"><button class="btn sm primary" data-act="pick-upload" data-target="recBg"' + (ro ? ' disabled' : '') + '>选择文件</button><button class="btn sm" data-act="clear-upload" data-target="recBg"' + (ro ? ' disabled' : '') + '>清除</button></div><div class="up-name" id="up-recBg-name"></div></div><input type="file" id="up-recBg-input" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4" hidden></div></div>' +
          '<div class="fitem" id="m-icon-item" data-field="icon"><div class="label"><span class="req">*</span>白噪音图标</div><div class="upload-box"><div class="up-preview" id="up-icon-preview"></div><div class="up-meta"><div>普通白噪音必填，PNG/SVG，200×200，≤300KB</div><div class="up-actions"><button class="btn sm primary" data-act="pick-upload" data-target="icon"' + (ro ? ' disabled' : '') + '>选择文件</button><button class="btn sm" data-act="clear-upload" data-target="icon"' + (ro ? ' disabled' : '') + '>清除</button></div><div class="up-name" id="up-icon-name"></div></div><input type="file" id="up-icon-input" accept="image/png,image/svg+xml" hidden></div><div class="err-msg">请上传白噪音图标</div></div>' +
          '<div class="fitem" id="m-color-item" data-field="color"><div class="label"><span class="req">*</span>白噪音色值</div><input type="text" id="m-color" value="' + esc(data.color || '') + '" placeholder="#RRGGBB"' + dis + '><div class="err-msg">请填写 #RRGGBB 色值</div></div>' +
          '<div class="fitem" id="m-wnCover-item" data-field="wnCover"><div class="label"><span class="req">*</span>白噪音封面</div><div class="upload-box"><div class="up-preview" id="up-wnCover-preview"></div><div class="up-meta"><div>是否精选=是时必填，不限比例，静态≤2MB/GIF≤5MB</div><div class="up-actions"><button class="btn sm primary" data-act="pick-upload" data-target="wnCover"' + (ro ? ' disabled' : '') + '>选择文件</button><button class="btn sm" data-act="clear-upload" data-target="wnCover"' + (ro ? ' disabled' : '') + '>清除</button></div><div class="up-name" id="up-wnCover-name"></div></div><input type="file" id="up-wnCover-input" accept="image/jpeg,image/png,image/webp,image/gif" hidden></div><div class="err-msg">请上传白噪音封面</div></div>' +
        '</div></div>' +
      /* 追加新字段：介绍页内容 */
      '<div class="form-section" id="m-intro-section"><div class="section-head"><span class="sec-bar"></span>介绍页内容（新增字段）<span class="sec-tip">白噪音不展示介绍页；旧课程描述保留在基础信息中</span></div>' +
        '<div class="tag-layout"><div class="fgrid">' +
          '<div class="fitem full"><div class="label">介绍页标题</div><input type="text" id="m-intro-title" maxlength="30" value="' + esc(data.introTitle || '') + '"' + dis + '></div>' +
          '<div class="fitem full"><div class="label">介绍页正文</div><textarea id="m-intro-body" rows="3"' + dis + '>' + esc(data.introBody || '') + '</textarea><div class="counter"><span id="m-body-count">' + (data.introBody || '').replace(/\s/g, '').length + '</span> / 1000</div></div>' +
        '</div><div class="intro-tag-preview"><div class="itp-title"><span class="tag tag-teal" style="height:18px">自动</span>介绍页标签预览</div><div class="chips" id="intro-tag-preview"></div><div class="itp-note" id="itp-note">由收听权限 + 细分 + 功效自动生成，不可手填</div></div></div></div>' +
      (isSeries ? '<div class="hint" style="padding:0 22px 18px;color:#8a94a3">提示：保存系列课头部字段后，回到列表点「查看」进入系列课内容配置，添加小课音频。</div>' : ''),
    footer: ro ? '<button class="btn" data-act="modal-close">关闭</button>' : '<button class="btn" data-act="modal-close">取消</button><button class="btn primary" data-act="content-save">保存</button>'
  };
}
function openContentModal(id, mode, kindArg, chapterCtx) {
  let item;
  if (id == null) { item = emptyContent(); if (kindArg) item.kind = kindArg; }
  else { item = deepCopyContent(CONTENT.find(function (c) { return c.id === id; }) || emptyContent()); }
  if (!item.refTracks) item.refTracks = [];
  if (!item.chapters) item.chapters = [];
  if (chapterCtx && chapterCtx.chapter) {
    const ch = chapterCtx.chapter;
    item = emptyContent();
    item.kind = 'single';
    item.name = ch.name; item.audioUrl = ch.audioUrl; item.audioDuration = ch.audioDuration || '';
    item.legacyDesc = ch.legacyDesc || ''; item.legacyType = ch.legacyType || item.legacyType;
    item.legacyCover = ch.cover; item.isFree = ch.isFree !== '付费'; item.legacyStatus = '已上架';
    item.sort = ch.sort || 0;
  }
  const view = mode === 'view';
  const opts = contentModalHTML(item, mode);
  openModal({ title: chapterCtx ? ((mode === 'add' || !chapterCtx.chapter) ? '添加小课' : '编辑小课') : opts.title, wide: true, body: opts.body, footer: opts.footer,
    ctx: { type: 'content', mode: mode, id: id, data: item, branchTitleBase: opts.title, chapterCtx: chapterCtx || null,
      upload_c34: mediaOf(item.cover34), upload_c11: mediaOf(item.cover11), upload_introBg: mediaOf(item.introBg), upload_recBg: mediaOf(item.recBg),
      upload_icon: mediaOf(item.icon), upload_wnCover: mediaOf(item.wnCover), refTrackErrors: [] },
    onMount: function () { mountContentModal(item, mode, view, chapterCtx); } });
}
function mountContentModal(item, mode, view, chapterCtx) {
  ['c34', 'c11', 'introBg', 'recBg', 'icon', 'wnCover'].forEach(function (t) { renderUploadPreview(t); });
  bindUploadInput('c34', UPLOAD_LIMIT.c34); bindUploadInput('c11', UPLOAD_LIMIT.c11);
  bindUploadInput('introBg', UPLOAD_LIMIT.introBg); bindUploadInput('recBg', UPLOAD_LIMIT.recBg);
  bindUploadInput('icon', UPLOAD_LIMIT.icon); bindUploadInput('wnCover', UPLOAD_LIMIT.wnCover);
  syncContentBranch();
  if (view) $$('#modal input, #modal select, #modal textarea, #modal button:not([data-act="modal-close"])').forEach(function (el) { el.disabled = true; });
  const body = $('#m-intro-body');
  if (body) body.addEventListener('input', function () { const c = $('#m-body-count'); if (c) c.textContent = body.value.replace(/\s/g, '').length; });
  const audioInput = $('#up-audio-input');
  if (audioInput) audioInput.addEventListener('change', function () {
    const f = audioInput.files && audioInput.files[0]; audioInput.value = '';
    if (!f) return; toast('音频已上传（原型模拟）', 'info');
  });
  $$('#modal input[name="m-kind"]').forEach(function (r) { r.addEventListener('change', function () { UI.modal.data.kind = r.value === '系列课' ? 'series' : 'single'; syncContentBranch(); updateIntroTagPreview(); }); });
  const contentModalEl = $('#modal');
  if (contentModalEl) contentModalEl.addEventListener('change', function (e) {
    const t = e.target;
    if (!t || !t.name) return;
    if (t.name === 'm-legacy-type') {
      const subs = LEGACY_SUBTYPES[t.value] || [];
      const row = $('#m-legacy-sub-row');
      if (row) row.innerHTML = subs.map(function (x) { return radio('m-legacy-sub', x, subs[0], false); }).join('');
      const subItem = $('#m-legacy-sub-item');
      if (subItem) subItem.style.display = subs.length ? '' : 'none';
      UI.modal.data.legacyType = t.value;
      UI.modal.data.legacySub = subs[0] || '';
      syncContentBranch(); updateIntroTagPreview();
    } else if (t.name === 'm-legacy-sub') {
      UI.modal.data.legacySub = t.value;
      syncContentBranch(); updateIntroTagPreview();
    } else if (t.name === 'm-featured') {
      UI.modal.data.topFeatured = t.value === '是';
      syncContentBranch(); updateIntroTagPreview();
    } else if (t.name === 'm-home-featured') {
      UI.modal.data.homeFeatured = t.value === '是';
      syncContentBranch(); updateIntroTagPreview();
    }
  });
  const modalEl = $('#modal');
  modalEl.oninput = function () { updateIntroTagPreview(); };
  modalEl.onchange = function () { updateIntroTagPreview(); };
}
function syncContentBranch() {
  if (!UI.modal) return;
  const type = (($('#modal input[name="m-legacy-type"]:checked') || {}).value) || '';
  const subs = LEGACY_SUBTYPES[type] || [];
  const sub = (($('#modal input[name="m-legacy-sub"]:checked') || {}).value) || '';
  const kind = (($('#modal input[name="m-kind"]:checked') || {}).value) || '单课';
  const isSeries = kind === '系列课';
  const featuredYes = (($('#modal input[name="m-featured"]:checked') || {}).value) === '是';
  const isFeaturedWhite = !isSeries && type === '白噪音' && featuredYes;
  const isWhite = !isFeaturedWhite && !isSeries && type === '白噪音';
  const homeYes = (($('#modal input[name="m-home-featured"]:checked') || {}).value) === '是';
  const subItem = $('#m-legacy-sub-item');
  if (subItem) subItem.style.display = (!isFeaturedWhite && subs.length) ? '' : 'none';
  const show = function (sel, on) { const el = $(sel); if (el) el.style.display = on ? '' : 'none'; };
  UI.modal.data.kind = isFeaturedWhite ? 'single' : (isSeries ? 'series' : 'single');
  UI.modal.data.legacyType = type;
  UI.modal.data.legacySub = sub;
  // 精选白噪音头部：只保留头部字段
  show('#m-desc-item', !isFeaturedWhite);
  show('#m-kind-item', !isFeaturedWhite);
  show('#m-effect-item', !isFeaturedWhite);
  show('#m-isnew-item', !isFeaturedWhite);
  show('#m-member-plan-item', !isFeaturedWhite);
  show('#m-legacy-status-item', !isFeaturedWhite);
  show('#m-new-end-item', !isFeaturedWhite);
  show('#m-sku-item', !isFeaturedWhite);
  show('#m-media-section', !isSeries && !isFeaturedWhite);
  show('#m-icon-item', isWhite);
  show('#m-color-item', isWhite);
  show('#m-c34-item', !isFeaturedWhite && (isSeries || !isWhite));
  show('#m-c11-item', !isFeaturedWhite && (isSeries || !isWhite));
  show('#m-introBg-item', !isFeaturedWhite && (isSeries || !isWhite));
  show('#m-recBg-item', !isFeaturedWhite && !isSeries && !isWhite);
  show('#m-intro-section', !isFeaturedWhite && !isWhite);
  show('#m-wnCover-item', isFeaturedWhite);
  const featureAllowed = !isSeries && !!FEATURED_SLOT[type];
  if (!featureAllowed) {
    const noEl = $('#modal input[name="m-featured"][value="否"]');
    if (noEl) noEl.checked = true;
    UI.modal.data.topFeatured = false;
  }
  show('#m-featured-item', featureAllowed);
  show('#m-featured-sort-item', featureAllowed && !isFeaturedWhite && featuredYes);
  show('#m-home-featured-item', true);
  show('#m-home-sort-item', homeYes);
  show('#m-type-sort-item', true);
  const tip = $('#m-cover-tip');
  if (tip) tip.textContent = isSeries ? '系列课：3:4 / 1:1 / 介绍页背景选填（未上传前台用默认图）' : (isFeaturedWhite ? '精选白噪音：仅需白噪音封面（必填，不限比例）；保存后列表点「查看」配置白噪音音频' : (isWhite ? '普通白噪音：白噪音图标 + 白噪音色值' : '单曲：3:4 / 1:1 / 介绍页背景选填，今日推荐背景选填'));
  // 分支层级展示：系列课 > 白噪音 > 普通单课
  let label, desc;
  if (isSeries) {
    label = '系列课分支';
    desc = '课程分类=系列课：先保存系列课头部字段，列表点「查看」进入系列课内音频配置添加小课；系列课不配置音频地址/白噪音素材。';
  } else if (isFeaturedWhite) {
    label = '白噪音分支 · 精选白噪音';
    desc = '白噪音 + 精选白噪音：只配置头部字段（课程名称、白噪音封面、内容权限、是否推荐页精选、排序）；保存后列表点「查看」进入精选白噪音音频配置，添加 2–7 条白噪音音频；该内容进入精选混音位。';
  } else if (isWhite) {
    label = '白噪音分支 · 普通白噪音';
    desc = '普通白噪音：旧音频地址 + 白噪音图标 + 白噪音色值；不显示新增介绍页模块。';
  } else {
    label = '普通单课分支';
    desc = '普通单课：旧音频地址 + 新封面 + 介绍页 + 内容权限 + 精选；无白噪音素材。';
  }
  const tipEl = $('#m-branch-tip');
  if (tipEl) tipEl.innerHTML = '<b>当前分支：' + esc(label) + '</b><span>' + esc(desc) + '</span>';
  const titleEl = $('.modal-title');
  if (titleEl) titleEl.textContent = (UI.modal.branchTitleBase || '内容') + ' · ' + label;
  updateFeaturedMap();
  updateIntroTagPreview();
}
function audioInputValue() { return ($('#m-audio') || {}).value || ''; }
function collectAndSaveContent() {
  const modal = UI.modal; if (!modal || modal.mode === 'view') return;
  const type = (($('#modal input[name="m-legacy-type"]:checked') || {}).value) || '';
  const sub = (($('#modal input[name="m-legacy-sub"]:checked') || {}).value) || '';
  const isFeaturedWhite = type === '白噪音' && (($('#modal input[name="m-featured"]:checked') || {}).value) === '是';
  const kindRadio = (($('#modal input[name="m-kind"]:checked') || {}).value) === '系列课' ? 'series' : 'single';
  const kind = isFeaturedWhite ? 'single' : kindRadio;
  const isSeries = kind === 'series';
  const isWhite = !isFeaturedWhite && !isSeries && type === '白噪音';
  const name = ($('#m-name').value || '').trim();
  const legacyType = type;
  const legacySub = sub;
  const effectMain = isFeaturedWhite ? (modal.data.effectMain || '提升深睡') : (($('#m-effect-main') || {}).value || '');
  const permission = (($('#modal input[name="m-permission"]:checked') || {}).value) || '免费';
  const homeYes = (($('#modal input[name="m-home-featured"]:checked') || {}).value) === '是';
  const featuredYes = (($('#modal input[name="m-featured"]:checked') || {}).value) === '是';
  const uploadedC34 = modal.upload_c34, uploadedC11 = modal.upload_c11, uploadedIntroBg = modal.upload_introBg, uploadedRecBg = modal.upload_recBg;
  const uploadedIcon = modal.upload_icon, uploadedWnCover = modal.upload_wnCover;
  const colorVal = ($('#m-color') || {}).value || '';
  let firstError = null;
  const err = function (field, msg) { setFieldError(field, true); const box = $('[data-field="' + field + '"]'); if (box) { const e = box.querySelector('.err-msg'); if (e) e.textContent = msg; if (!firstError) firstError = box; } };
  ['name', 'audio', 'legacySub', 'effectMain', 'icon', 'color', 'wnCover'].forEach(function (f) { setFieldError(f, false); });
  if (name.length < 2 || name.length > 30) err('name', '请输入 2–30 个字符的课程名称');
  if (!isFeaturedWhite && (LEGACY_SUBTYPES[legacyType] || []).length && !legacySub) err('legacySub', '请选择小分类');
  if (isFeaturedWhite) {
    if (!uploadedWnCover || !uploadedWnCover.src) err('wnCover', '请上传白噪音封面');
  } else if (isSeries) {
    if (!effectMain) err('effectMain', '请选择主功效');
  } else if (isWhite) {
    if (!($('#m-audio').value || '').trim()) err('audio', '请填写音视频地址');
    if (!uploadedIcon || !uploadedIcon.src) err('icon', '请上传白噪音图标');
    if (!/^#[0-9a-fA-F]{6}$/.test(colorVal)) err('color', '请填写 #RRGGBB 色值');
    if (!effectMain) err('effectMain', '请选择主功效');
  } else {
    if (!($('#m-audio').value || '').trim()) err('audio', '请填写音视频地址');
    if (!effectMain) err('effectMain', '请选择主功效');
  }
  if (firstError) { toast('还有必填项未完成，请检查标红字段', 'error'); if (firstError.scrollIntoView) firstError.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
  const keep = modal.data || {};
  const legacyStatus = isFeaturedWhite ? (keep.legacyStatus || '已上架') : ((($('#modal input[name="m-legacy-status"]:checked') || {}).value) || '已上架');
  const homeFeaturedSort = homeYes ? (parseInt(($('#m-home-featured-sort') || {}).value, 10) || 0) : 0;
  const typeSort = parseInt(($('#m-sort') || {}).value, 10) || 0;
  const topFeatured = (!isSeries && !!FEATURED_SLOT[legacyType]) ? featuredYes : false;
  const item = {
    id: modal.id == null ? (Math.max.apply(null, CONTENT.map(function (c) { return c.id; })) + 1) : modal.id,
    name: name,
    legacyDesc: isFeaturedWhite ? (keep.legacyDesc || '') : $('#m-legacy-desc').value,
    kind: kind,
    legacyType: legacyType,
    isFree: isFeaturedWhite ? !!keep.isFree : (permission === '免费'),
    isNew: isFeaturedWhite ? !!keep.isNew : ((($('#modal input[name="m-isnew"]:checked') || {}).value) === '是'),
    memberPlan: isFeaturedWhite ? (keep.memberPlan || '无') : ((($('#modal input[name="m-member-plan"]:checked') || {}).value) || '无'),
    legacyStatus: legacyStatus,
    newEnd: isFeaturedWhite ? (keep.newEnd || '') : (($('#m-new-end') || {}).value || ''),
    sku: isFeaturedWhite ? (keep.sku || '') : (($('#m-sku') || {}).value || '').trim(),
    sort: typeSort,
    featuredSort: topFeatured ? (parseInt(($('#m-featured-sort') || {}).value, 10) || 0) : 0,
    homeFeaturedSort: homeFeaturedSort,
    audioUrl: (isSeries || isFeaturedWhite) ? '' : ($('#m-audio').value || '').trim(),
    audioDuration: (isSeries || isFeaturedWhite) ? '' : (($('#m-duration') || {}).value || ''),
    trialDuration: '',
    type: legacyType, sub: isFeaturedWhite ? (keep.legacySub || ((LEGACY_SUBTYPES[legacyType] || [])[0] || '')) : legacySub, legacySub: isFeaturedWhite ? (keep.legacySub || ((LEGACY_SUBTYPES[legacyType] || [])[0] || '')) : legacySub, effectMain: effectMain,
    cover34: (isFeaturedWhite || isWhite) ? null : uploadedC34,
    cover11: (isFeaturedWhite || isWhite) ? null : uploadedC11,
    introBg: (isFeaturedWhite || isWhite) ? null : uploadedIntroBg,
    recBg: (isFeaturedWhite || isWhite) ? null : uploadedRecBg,
    icon: isWhite ? uploadedIcon : null,
    color: isWhite ? colorVal : '',
    wnCover: isFeaturedWhite ? uploadedWnCover : null,
    introTitle: (isFeaturedWhite || isWhite) ? '' : (($('#m-intro-title') || {}).value || ''),
    introBody: (isFeaturedWhite || isWhite) ? '' : (($('#m-intro-body') || {}).value || ''),
    permission: permission,
    status: legacyStatus === '已上架' ? 'on' : 'off',
    newDate: isFeaturedWhite ? (keep.newDate || '') : (($('#m-new-end') || {}).value || ''),
    topFeatured: topFeatured,
    homeFeatured: homeYes,
    refTracks: isFeaturedWhite ? (keep.refTracks || []) : [],
    chapters: kind === 'series' ? ((modal.id != null && (CONTENT.find(function (c) { return c.id === modal.id; }) || {}).chapters) || []) : []
  };
  if (modal.mode === 'add') {
    CONTENT.unshift(item);
    toast(isFeaturedWhite ? '精选白噪音头部已添加，请点「查看」配置音频' : '内容已添加');
  } else {
    const idx = CONTENT.findIndex(function (c) { return c.id === modal.id; });
    if (idx >= 0) CONTENT[idx] = item;
    toast('内容已保存');
  }
  closeModal();
  if (UI.active === 'content') renderPage(); else navigate('content');
}
function chapterModalHTML(ch, mode, series) {
  const ro = mode === 'view'; const dis = ro ? ' disabled' : '';
  return {
    title: mode === 'add' ? '添加小课' : mode === 'edit' ? '编辑小课' : '查看小课', wide: true,
    body:
      '<div class="form-section"><div class="section-head"><span class="sec-bar"></span>基础信息（旧字段）<span class="sec-tip">系列课：' + esc(series.name) + '</span></div>' +
        '<div class="fgrid single-col">' +
          '<div class="fitem full"><div class="label">系列课名称</div><input type="text" value="' + esc(series.name) + '" disabled><div class="hint">只读，顶部展示</div></div>' +
          '<div class="fitem" data-field="chName"><div class="label"><span class="req">*</span>小课名称</div><input type="text" id="c-name" maxlength="30" value="' + esc(ch.name || '') + '"' + dis + '><div class="err-msg">请输入小课名称</div></div>' +
          '<div class="fitem" data-field="chAudio"><div class="label"><span class="req">*</span>音视频地址</div><div style="display:flex;gap:8px"><input type="text" id="c-audio" value="' + esc(ch.audioUrl || '') + '" placeholder="https://… .mp3 / .mp4"' + dis + '><button class="btn sm primary" data-act="chapter-pick-audio"' + (ro ? ' disabled' : '') + '>上传</button><input type="file" id="up-chapter-audio-input" accept="audio/*,video/mp4" hidden></div><div class="err-msg">请填写音视频地址</div></div>' +
          '<div class="fitem"><div class="label">音视频时长</div><input type="text" id="c-duration" value="' + esc(ch.audioDuration || '') + '"' + dis + '></div>' +

          '<div class="fitem"><div class="label"><span class="req">*</span>是否免费</div><div class="radio-row">' + radio('c-isfree', '免费', ch.isFree === '免费' ? '免费' : '付费', ro) + radio('c-isfree', '付费', ch.isFree === '免费' ? '免费' : '付费', ro) + '</div></div>' +
          '<div class="fitem" data-field="chDate"><div class="label"><span class="req">*</span>上线时间</div><input type="date" id="c-online" value="' + esc(ch.onlineDate || '') + '"' + dis + '><div class="err-msg">请选择上线时间</div></div>' +
          '<div class="fitem"><div class="label"><span class="req">*</span>是否显示</div><div class="radio-row">' + radio('c-visible', '显示', ch.visible === '显示' ? '显示' : '隐藏', ro) + radio('c-visible', '隐藏', ch.visible === '显示' ? '显示' : '隐藏', ro) + '</div></div>' +
          '<div class="fitem"><div class="label">排序</div><input type="number" id="c-sort" value="' + (ch.sort == null ? 0 : ch.sort) + '"' + dis + '></div>' +
        '</div></div>' +
      '<div class="form-section"><div class="section-head"><span class="sec-bar"></span>封面（1:1）<span class="sec-tip">唯一封面，必填；1080×1080，静态≤2MB / GIF≤5MB</span></div><div class="fgrid single-col">' +
        '<div class="fitem" data-field="chCover11"><div class="label"><span class="req">*</span>音频卡片封面（1:1）</div><div class="upload-box"><div class="up-preview" id="up-chapterCover11-preview"></div><div class="up-meta"><div>JPG / PNG / WebP / GIF（GIF≤5MB），静态≤2MB；建议 1080×1080</div><div class="up-actions"><button class="btn sm primary" data-act="pick-upload" data-target="chapterCover11"' + (ro ? ' disabled' : '') + '>选择文件</button><button class="btn sm" data-act="clear-upload" data-target="chapterCover11"' + (ro ? ' disabled' : '') + '>清除</button></div><div class="up-name" id="up-chapterCover11-name"></div></div><input type="file" id="up-chapterCover11-input" accept="image/jpeg,image/png,image/webp,image/gif" hidden></div><div class="err-msg">请上传音频卡片封面（1:1）</div></div>' +
      '</div></div>',
    footer: ro ? '<button class="btn" data-act="modal-close">关闭</button>' : '<button class="btn" data-act="modal-close">取消</button><button class="btn primary" data-act="chapter-save">保存</button>'
  };
}
function openChapterModal(seriesId, index) {
  const series = CONTENT.find(function (c) { return c.id === seriesId; }); if (!series) return;
  const ch = index == null ? { name: '', audioUrl: '', audioDuration: '', cover11: null, isFree: '免费', onlineDate: '', visible: '显示', sort: (series.chapters || []).length } : series.chapters[index];
  const view = false;
  const opts = chapterModalHTML(ch, index == null ? 'add' : 'edit', series);
  openModal({ title: opts.title, wide: true, body: opts.body, footer: opts.footer,
    ctx: { type: 'chapter', seriesId: seriesId, index: index, upload_chapterCover11: mediaOf(ch.cover11) },
    onMount: function () {
      renderUploadPreview('chapterCover11');
      bindUploadInput('chapterCover11', UPLOAD_LIMIT.chapterCover11);
      const au = $('#up-chapter-audio-input');
      if (au) au.addEventListener('change', function () { const f = au.files && au.files[0]; au.value = ''; if (f) { $('#c-audio').value = 'https://cdn.navolove.com/resource/sleep/uploads/' + encodeURIComponent(f.name); toast('已上传（模拟）', 'info'); } });
    } });
}
function collectAndSaveChapter() {
  const modal = UI.modal; if (!modal) return;
  const series = CONTENT.find(function (c) { return c.id === modal.seriesId; }); if (!series) return;
  const name = ($('#c-name').value || '').trim();
  const audio = ($('#c-audio').value || '').trim();
  const cover11 = modal.upload_chapterCover11;
  const online = $('#c-online').value;
  const fail = function (field, msg) { const box = $('[data-field="' + field + '"]'); if (box) { box.classList.add('has-error'); const e = box.querySelector('.err-msg'); if (e) e.textContent = msg; box.scrollIntoView({ block: 'center', behavior: 'smooth' }); } toast(msg, 'error'); };
  ['chName', 'chAudio', 'chCover11', 'chDate'].forEach(function (f) { const b = $('[data-field="' + f + '"]'); if (b) b.classList.remove('has-error'); });
  if (!name) return fail('chName', '请输入小课名称');
  if (!audio) return fail('chAudio', '请填写音视频地址');
  if (!cover11 || !cover11.src) return fail('chCover11', '请上传音频卡片封面（1:1）');
  if (!online) return fail('chDate', '请选择上线时间');
  const ch = { id: modal.index == null ? (Date.now() % 1000000) : series.chapters[modal.index].id, name: name, audioUrl: audio, audioDuration: ($('#c-duration').value || ''), isFree: (($('#modal input[name="c-isfree"]:checked') || {}).value) || '免费', onlineDate: online, visible: (($('#modal input[name="c-visible"]:checked') || {}).value) || '显示', sort: parseInt($('#c-sort').value, 10) || 0, cover11: cover11 };
  series.chapters = series.chapters || [];
  if (modal.index == null) series.chapters.push(ch); else series.chapters[modal.index] = ch;
  toast('小课已保存'); closeModal(); renderPage();
}

/* =========================================================
   榜单配置
   ========================================================= */
let rankDraft = RANK_INIT.map(function (r) { return { id: String(r.id), subtitle: r.subtitle }; });
function findContent(id) {
  const n = parseInt(id, 10);
  if (!id || isNaN(n)) return null;
  return CONTENT.find(function (c) { return c.id === n; }) || null;
}
function rankRowHTML(pos) {
  const idx = pos - 1;
  const d = rankDraft[idx] || { id: '', subtitle: '' };
  const c = findContent(d.id);
  return '<tr class="' + (rankError[idx] ? 'rank-row-error' : '') + '" data-rank-row="' + pos + '">' +
    '<td class="col-center"><b>' + pos + '</b></td>' +
    '<td><span class="rank ' + (pos <= 3 ? 'top' + pos : 'topn') + '">TOP' + pos + '</span></td>' +
    '<td><input type="text" class="rank-id-input" id="rank-id-' + pos + '" data-rank-pos="' + pos + '" data-rank-k="id" value="' + esc(d.id) + '" placeholder="内容 ID"><span class="rank-err' + (rankError[idx] ? '' : ' hidden') + '" id="rank-err-' + pos + '">' + esc(rankError[idx] || '') + '</span></td>' +
    '<td><div class="rank-content" id="rank-info-' + pos + '">' + rankInfoHTML(d.id) + '</div></td>' +
    '<td><input type="text" class="rank-subtitle-input" id="rank-subtitle-' + pos + '" data-rank-pos="' + pos + '" data-rank-k="subtitle" maxlength="10" value="' + esc(d.subtitle) + '" placeholder="副标题，≤10 字"></td>' +
    '<td class="col-center"><button class="btn sm" data-act="rank-clear" data-pos="' + pos + '">清除</button></td>' +
    '</tr>';
}
function rankInfoHTML(id) {
  if (!id) return '<span class="rank-empty">未配置（前台按内容排序兜底）</span>';
  const c = findContent(id);
  if (!c) return '<span class="rank-empty" style="color:#ff4d4f">未找到 ID ' + esc(id) + '</span>';
  return thumbHTML(c.cover11 || c.cover34, { broken: c.coverBroken }) + '<div class="info" style="min-width:0"><div class="nm">' + esc(c.name) + '</div><div class="ty">' + esc(c.type) + ' · ' + esc(c.sub) + (c.status === 'off' ? ' · <span style="color:#ff4d4f">已禁用</span>' : '') + '</div></div>';
}
let rankError = [null, null, null, null, null, null, null, null, null, null];
function rankPageHTML() {
  let rows = '';
  for (let i = 1; i <= 10; i++) rows += rankRowHTML(i);
  return '<div class="page"><div class="rank-layout"><div class="rank-main">' +
    '<div class="query-card" style="display:block"><div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">' +
      '<div style="font-size:13px;color:#4a5563">热门榜单固定 10 个位置（TOP1–TOP10），只需填写 <b>内容 ID</b> 与 <b>副标题</b>（≤10 字，有内容 ID 时必填，可随意填写）；名称、封面、类型自动读取内容配置，保存即生效。</div>' +
      '<div class="q-actions" style="margin-left:auto"><button class="btn primary" data-act="rank-save">保存榜单</button></div>' +
    '</div></div>' +
    '<div class="card"><div class="card-head"><div class="card-title"><span class="bar"></span>榜单配置 <span class="card-sub">位置 1–10 对应首页 TOP1–TOP10；搜索页热门榜复用前 5 条</span></div></div>' +
      '<div class="table-wrap"><table class="grid rank-table"><colgroup><col style="width:66px"><col style="width:86px"><col style="width:190px"><col><col style="width:200px"><col style="width:90px"></colgroup>' +
      '<thead><tr><th class="col-center">位置</th><th>TOP 名次</th><th>内容 ID</th><th>内容信息（自动读取）</th><th>副标题</th><th class="col-center">操作</th></tr></thead>' +
      '<tbody id="rankTbody">' + rows + '</tbody></table></div>' +
      '<div class="card-foot-note">校验：内容 ID 需存在且为启用状态；同一 ID 不可重复；填了 ID 必须填副标题（≤10 字）。首页未配置或不足时按内容排序兜底。</div>' +
    '</div></div>' +
    '<aside class="rank-side">' + rankPreviewHTML() + '</aside></div></div>';
}
function rankPreviewHTML() {
  return '<div class="preview-card"><div class="pc-head"><div class="pc-title"><span class="bar"></span>前台预览 <span class="card-sub" style="font-size:11px;color:#98a2b3">实时随输入更新</span></div></div>' +
    '<div class="rp-tabs"><span class="rp-tab' + (UI.rankPreview.tab === 'home' ? ' active' : '') + '" data-act="rank-tab" data-tab="home">首页 · 热门榜单</span>' +
    '<span class="rp-tab' + (UI.rankPreview.tab === 'search' ? ' active' : '') + '" data-act="rank-tab" data-tab="search">搜索页 · 热门榜</span></div>' +
    '<div class="rp-body" id="rankPreviewBody">' + rankPreviewBodyHTML() + '</div></div>';
}
function rankItemHTML(pos, opts) {
  const o = opts || {};
  const d = rankDraft[pos - 1] || { id: '', subtitle: '' };
  const c = findContent(d.id);
  if (!c) {
    return '<div class="rp-item"><span class="rank ' + (pos <= 3 ? 'top' + pos : 'topn') + '">' + (o.search ? (pos) : 'TOP' + pos) + '</span>' +
      '<div class="info"><div class="nm muted">位置 ' + pos + ' 未配置</div><div class="sub">' + (o.search ? '前台按内容排序兜底' : '按内容排序兜底') + '</div></div></div>';
  }
  return '<div class="rp-item">' +
    '<span class="rank ' + (pos <= 3 ? 'top' + pos : 'topn') + '">' + (o.search ? (pos) : 'TOP' + pos) + '</span>' +
    thumbHTML(c.cover11 || c.cover34, { broken: c.coverBroken }) +
    '<div class="info"><div class="nm">' + esc(c.name) + '</div><div class="sub">' + (o.search ? esc(c.type) : (d.subtitle ? esc(d.subtitle) : '副标题待填')) + '</div></div>' +
    (o.search ? '' : '<span class="play">▶</span>') + '</div>';
}
function rankPreviewBodyHTML() {
  if (UI.rankPreview.tab === 'home') {
    const page = UI.rankPreview.page;
    let items = '';
    for (let i = page * 3 + 1; i <= Math.min(10, page * 3 + 3); i++) items += rankItemHTML(i, {});
    return '<div class="rp-page-label"><span>首页 · 第 ' + (page + 1) + ' / 4 页（每页 3 条，最后一页 1 条）</span><span>共 10 个位置</span></div>' + items +
      '<div class="rp-dots">' + [0, 1, 2, 3].map(function (p) {
        return '<span class="rp-dot' + (p === page ? ' active' : '') + '" data-act="rank-page" data-page="' + p + '"></span>';
      }).join('') + '</div>';
  }
  let items = '';
  for (let i = 1; i <= 5; i++) items += rankItemHTML(i, { search: true });
  return '<div class="rp-page-label"><span>搜索页 · 热门榜（前 5 条，不展示副标题）</span><span>复用前 5 个位置</span></div>' + items;
}
function refreshRankPreview() {
  const body = $('#rankPreviewBody');
  if (!body) return;
  body.innerHTML = rankPreviewBodyHTML();
  $$('.rp-tab').forEach(function (t) { t.classList.toggle('active', t.dataset.tab === UI.rankPreview.tab); });
}
function refreshRankRow(pos) {
  const row = $('[data-rank-row="' + pos + '"]');
  if (!row) return;
  const idx = pos - 1;
  row.querySelector('#rank-info-' + pos).innerHTML = rankInfoHTML(rankDraft[idx].id);
  const errEl = row.querySelector('#rank-err-' + pos);
  if (errEl) {
    errEl.textContent = rankError[idx] || '';
    errEl.classList.toggle('hidden', !rankError[idx]);
  }
  row.classList.toggle('rank-row-error', !!rankError[idx]);
}
function bindRankPage() {}
function validateAndSaveRank() {
  rankError = [null, null, null, null, null, null, null, null, null, null];
  const seen = {};
  let bad = 0;
  const filled = rankDraft.filter(function (d) { return d.id.trim(); }).length;
  for (let i = 0; i < 10; i++) {
    const d = rankDraft[i];
    const id = d.id.trim();
    if (!id) continue;
    const c = findContent(id);
    if (!c) { rankError[i] = '内容不存在'; bad++; continue; }
    if (c.status === 'off') { rankError[i] = '内容已禁用'; bad++; continue; }
    if (seen[id]) { rankError[i] = '与位置 ' + seen[id] + ' 重复'; bad++; continue; }
    seen[id] = i + 1;
    if (!d.subtitle.trim()) { rankError[i] = '请填写副标题'; bad++; continue; }
    if (d.subtitle.trim().length > 10) { rankError[i] = '副标题 ≤ 10 字'; bad++; continue; }
  }
  for (let i = 0; i < 10; i++) refreshRankRow(i + 1);
  if (bad) {
    toast('榜单有 ' + bad + ' 处需要修正，请检查标红位置', 'error');
    const first = $('.rank-row-error');
    if (first) first.scrollIntoView({ block: 'center', behavior: 'smooth' });
    return;
  }
  RANKING = rankDraft.map(function (d) { return { id: d.id.trim(), subtitle: d.subtitle.trim() }; });
  toast(filled === 10 ? '榜单已保存，首页 TOP1–TOP10 生效' : '榜单已保存（' + filled + '/10 个位置已配置，未配置位置按内容排序兜底）');
}

/* =========================================================
   搜索发现配置
   ========================================================= */
function suffixChipHTML(item) {
  if (item.suffix === 'hot') return '<span class="sfx-hot">🔥热🔥</span>';
  if (item.suffix === 'new') return '<span class="sfx-new">new</span>';
  return '';
}
function suffixTagHTML(suffix) {
  if (suffix === 'hot') return '<span class="tag tag-orange">热</span>';
  if (suffix === 'new') return '<span class="tag tag-blue">new</span>';
  return '<span class="tag tag-gray">无</span>';
}
function suffixName(suffix) {
  return suffix === 'hot' ? '热' : suffix === 'new' ? 'new' : '无';
}
function validSearchItems() {
  return SEARCH.filter(function (s) { return s.status === 'on'; }).sort(function (a, b) { return a.sort - b.sort; });
}
function searchPreviewChipsHTML() {
  const items = validSearchItems();
  if (!items.length) return '<span class="sc-empty">暂无有效词条，前台将隐藏「搜索发现」模块</span>';
  return items.map(function (s) {
    return '<span class="sc-chip" data-act="search-chip" data-word="' + esc(s.word) + '">' + esc(s.word) + suffixChipHTML(s) + '</span>';
  }).join('');
}
function searchPageHTML() {
  const items = SEARCH.slice().sort(function (a, b) { return a.sort - b.sort; });
  const rows = items.map(function (s) {
    return '<tr data-search-id="' + s.id + '">' +
      '<td><b>' + esc(s.word) + '</b></td>' +
      '<td>' + suffixTagHTML(s.suffix) + '</td>' +
      '<td>' + s.sort + '</td>' +
      '<td><span class="' + (s.status === 'on' ? 'status-on' : 'status-off') + '">' + (s.status === 'on' ? '启用' : '禁用') + '</span></td>' +
      '<td><div class="ops"><a data-act="search-edit" data-id="' + s.id + '">编辑</a>' +
        '<a data-act="search-toggle" data-id="' + s.id + '">' + (s.status === 'on' ? '禁用' : '启用') + '</a>' +
        '<a class="danger" data-act="search-del" data-id="' + s.id + '">删除</a></div></td></tr>';
  }).join('');
  return '<div class="page">' +
    '<div class="card"><div class="card-head"><div class="card-title"><span class="bar"></span>搜索发现预览 <span class="card-sub">按排序展示启用中的词条，最多 6 个；点击词条发起搜索</span></div></div>' +
      '<div class="card-body"><div class="search-preview" id="searchPreviewChips">' + searchPreviewChipsHTML() + '</div></div></div>' +
    '<div class="card"><div class="card-head"><div class="card-title"><span class="bar"></span>搜索发现列表 <span class="card-sub">共 <b id="searchTotal">' + SEARCH.length + '</b> 个词条 · 有效（启用）<b id="searchValidCount">' + validSearchItems().length + '</b> 个</span></div>' +
      '<div class="head-actions"><button class="btn primary" data-act="search-add">＋ 添加搜索词</button></div></div>' +
      '<table class="grid"><colgroup><col style="width:240px"><col style="width:150px"><col style="width:120px"><col style="width:120px"><col></colgroup>' +
      '<thead><tr><th>搜索词</th><th>后缀标记</th><th>排序</th><th>状态</th><th>操作</th></tr></thead><tbody id="searchTbody">' + rows + '</tbody></table>' +
      '<div class="card-foot-note">规则：搜索词 2–10 字且全站唯一；后缀标记只作装饰，不参与搜索；最多 6 个有效词（建议 3 个）；无有效词时前台隐藏该模块。</div>' +
    '</div>' +
    '<div class="pagination" style="padding-left:4px"><span>共 <b id="searchTotal2">' + SEARCH.length + '</b> 条</span><div class="pager"><span class="page-btn">‹</span><span class="page-btn active">1</span><span class="page-btn">›</span></div></div>' +
  '</div>';
}
function bindSearchPage() {}
function refreshSearchPage() {
  const chipBox = $('#searchPreviewChips');
  if (chipBox) chipBox.innerHTML = searchPreviewChipsHTML();
  const rows = SEARCH.slice().sort(function (a, b) { return a.sort - b.sort; }).map(function (s) {
    return '<tr data-search-id="' + s.id + '"><td><b>' + esc(s.word) + '</b></td><td>' + suffixTagHTML(s.suffix) + '</td><td>' + s.sort + '</td>' +
      '<td><span class="' + (s.status === 'on' ? 'status-on' : 'status-off') + '">' + (s.status === 'on' ? '启用' : '禁用') + '</span></td>' +
      '<td><div class="ops"><a data-act="search-edit" data-id="' + s.id + '">编辑</a><a data-act="search-toggle" data-id="' + s.id + '">' +
      (s.status === 'on' ? '禁用' : '启用') + '</a><a class="danger" data-act="search-del" data-id="' + s.id + '">删除</a></div></td></tr>';
  }).join('');
  const tb = $('#searchTbody'); if (tb) tb.innerHTML = rows;
  const vc = $('#searchValidCount'); if (vc) vc.textContent = validSearchItems().length;
  const st = $('#searchTotal'); if (st) st.textContent = SEARCH.length;
  const st2 = $('#searchTotal2'); if (st2) st2.textContent = SEARCH.length;
}
const BAD_WORDS = ['治愈', '根治', '疗效', '第一', '最好', '绝对', '永久'];
function openSearchModal(id) {
  const item = id == null ? { word: '', suffix: 'none', sort: SEARCH.length + 1, status: 'on', start: '', end: '' } : SEARCH.find(function (s) { return s.id === id; });
  if (!item) return;
  const isEdit = id != null;
  const radio = function (name, val, cur) { return '<label><input type="radio" name="' + name + '" value="' + val + '"' + (cur === val ? ' checked' : '') + '>' + ({ none: '无', hot: '热', new: 'new' }[val]) + '</label>'; };
  openModal({
    ctx: { type: 'search', id: id },
    title: isEdit ? '编辑搜索词' : '添加搜索词',
    body: '<div class="fgrid" style="padding-top:14px">' +
      '<div class="fitem" data-field="word"><div class="label"><span class="req">*</span>搜索词</div><input type="text" id="s-word" maxlength="10" value="' + esc(item.word) + '" placeholder="2–10 个字，全站唯一"><div class="hint">前台展示为标签文字，点击后以该词发起搜索</div><div class="err-msg">请输入 2–10 个字的搜索词</div></div>' +
      '<div class="fitem"><div class="label"><span class="req">*</span>后缀标记</div><div class="radio-row">' + radio('s-suffix', 'none', item.suffix) + radio('s-suffix', 'hot', item.suffix) + radio('s-suffix', 'new', item.suffix) + '</div><div class="hint">热 → 🔥热🔥 样式；new → 橙色斜体 new；后缀只作装饰</div></div>' +
      '<div class="fitem"><div class="label"><span class="req">*</span>排序</div><input type="number" id="s-sort" value="' + (item.sort || 1) + '"><div class="hint">数字越小越靠前</div></div>' +
      '<div class="fitem"><div class="label"><span class="req">*</span>状态</div><div class="radio-row">' +
        '<label><input type="radio" name="s-status" value="on"' + (item.status === 'on' ? ' checked' : '') + '>启用</label>' +
        '<label><input type="radio" name="s-status" value="off"' + (item.status === 'off' ? ' checked' : '') + '>禁用</label></div></div>' +
      '<div class="fitem"><div class="label">生效开始时间</div><input type="datetime-local" id="s-start" value="' + esc((item.start || '').replace(' ', 'T')) + '"><div class="hint">为空表示立即生效</div></div>' +
      '<div class="fitem"><div class="label">生效结束时间</div><input type="datetime-local" id="s-end" value="' + esc((item.end || '').replace(' ', 'T')) + '"><div class="hint">为空表示长期有效，须晚于开始时间</div></div>' +
    '</div>',
    footer: '<button class="btn" data-act="modal-close">取消</button><button class="btn primary" data-act="search-save">保存</button>'
  });
}
function saveSearch() {
  const word = ($('#s-word').value || '').trim();
  const suffix = (($('#modal input[name="s-suffix"]:checked') || {}).value) || 'none';
  const sort = parseInt($('#s-sort').value, 10) || 1;
  const status = (($('#modal input[name="s-status"]:checked') || {}).value) || 'on';
  const start = ($('#s-start').value || '').replace('T', ' ');
  const end = ($('#s-end').value || '').replace('T', ' ');
  const item = UI.modal;
  const setErr = function (field, msg) {
    const box = $('[data-field="' + field + '"]');
    if (box) { box.classList.add('has-error'); if (msg) box.querySelector('.err-msg').textContent = msg; }
    if (box) box.scrollIntoView({ block: 'center', behavior: 'smooth' });
    toast(msg || '请检查输入', 'error');
  };
  if (word.length < 2 || word.length > 10) return setErr('word', '搜索词需 2–10 个字');
  const dup = SEARCH.find(function (s) { return s.word === word && s.id !== item.id; });
  if (dup) return setErr('word', '搜索词「' + word + '」已存在，请勿重复');
  if (BAD_WORDS.some(function (w) { return word.indexOf(w) >= 0; })) return setErr('word', '搜索词包含医疗 / 绝对化违规用语，请修改');
  if (status === 'on') {
    const enabledOthers = SEARCH.filter(function (s) { return s.status === 'on' && s.id !== item.id; }).length;
    if (enabledOthers >= 6) return setErr('word', '最多 6 个有效词条，请先禁用或删除其他词条');
  }
  if (start && end && end <= start) return setErr('word', '生效结束时间需晚于开始时间');
  if (item.id == null) {
    SEARCH.push({ id: Math.max.apply(null, SEARCH.map(function (s) { return s.id; })) + 1, word: word, suffix: suffix, sort: sort, status: status, start: start, end: end });
    toast('搜索词已添加');
  } else {
    const target = SEARCH.find(function (s) { return s.id === item.id; });
    Object.assign(target, { word: word, suffix: suffix, sort: sort, status: status, start: start, end: end });
    toast('搜索词已保存');
  }
  closeModal();
  if (UI.active === 'search') refreshSearchPage(); else navigate('search');
}

/* =========================================================
   精选白噪音音频配置
   ========================================================= */
function currentFeaturedAudio() {
  return CONTENT.find(function (c) { return c.id === UI.featuredAudioId; });
}
function featuredAudioErrorHTML(i) {
  const e = (UI.faErrors || [])[i];
  return e ? '<span class="rank-err">' + esc(e) + '</span>' : '';
}
function featuredAudioRowsHTML(item) {
  const tracks = item.refTracks || [];
  if (!tracks.length) return '<tr><td colspan="6"><div class="empty-tip">暂无白噪音音频，点击「添加白噪音」新增（2–7 条）</div></td></tr>';
  const errs = UI.faErrors || [];
  return tracks.map(function (t, i) {
    return '<tr data-fa-row="' + i + '" class="' + (errs[i] ? 'row-error' : '') + '">' +
      '<td class="col-center"><b>' + (i + 1) + '</b></td>' +
      '<td><span class="mono">' + esc(t.contentId) + '</span></td>' +
      '<td><b>' + esc(t.name || '') + '</b>' + featuredAudioErrorHTML(i) + '</td>' +
      '<td>' + esc(t.duration || '—') + '</td>' +
      '<td>' + (i + 1) + '</td>' +
      '<td><div class="ops"><a data-act="fa-up" data-i="' + i + '">上移</a><a data-act="fa-down" data-i="' + i + '">下移</a><a class="danger" data-act="fa-del" data-i="' + i + '">删除</a></div></td></tr>';
  }).join('');
}
function featuredAudioPageHTML() {
  const it = currentFeaturedAudio();
  if (!it) { UI.featuredAudioId = null; return contentPageHTML(); }
  const tracks = it.refTracks || [];
  return '<div class="page"><div class="card"><div class="card-head"><div class="card-title"><span class="bar"></span>精选白噪音音频配置 · ' + esc(it.name) +
    ' <span class="card-sub">白噪音 · 精选白噪音 · 共 ' + tracks.length + ' 条音频 · 用于精选混音位</span></div>' +
    '<div class="head-actions"><button class="btn sm" data-act="fa-back">返回内容配置</button><button class="btn sm" data-act="fa-add">＋ 添加白噪音</button><button class="btn primary" data-act="fa-save">保存</button></div></div>' +
    '<div class="table-wrap"><table class="grid"><colgroup><col style="width:56px"><col style="width:160px"><col style="width:240px"><col style="width:110px"><col style="width:80px"><col style="width:180px"></colgroup>' +
    '<thead><tr><th class="col-center">序号</th><th>白噪音音频 ID</th><th>音频名称</th><th>音频时长</th><th>排序</th><th>操作</th></tr></thead>' +
    '<tbody id="faTbody">' + featuredAudioRowsHTML(it) + '</tbody></table></div>' +
    '<div class="card-foot-note">至少 2 条、最多 7 条；同一精选内音频不可重复；只能引用已启用且未禁用的白噪音单曲；点击保存时校验并定位错误行。</div>' +
    '</div></div>';
}
function bindFeaturedAudioPage() {}
function refreshFeaturedAudioPage() {
  const it = currentFeaturedAudio(); if (!it) return;
  const tb = $('#faTbody'); if (tb) tb.innerHTML = featuredAudioRowsHTML(it);
  const title = $('.card-title .card-sub');
  if (title) title.textContent = '白噪音 · 精选白噪音 · 共 ' + (it.refTracks || []).length + ' 条音频 · 用于精选混音位';
}
function validateFeaturedAudio(showToast) {
  const it = currentFeaturedAudio(); if (!it) return false;
  const tracks = it.refTracks || [];
  const errs = tracks.map(function (t) {
    const c = findContent(t.contentId);
    if (!c) return '内容不存在';
    if (c.status === 'off') return '内容已禁用';
    if (c.kind !== 'single' || c.legacyType !== '白噪音' || c.topFeatured) return '只能引用普通白噪音单曲';
    return '';
  });
  const seen = {};
  tracks.forEach(function (t, i) {
    if (errs[i]) return;
    if (seen[t.contentId]) errs[i] = '与第 ' + seen[t.contentId] + ' 条重复';
    else seen[t.contentId] = i + 1;
  });
  UI.faErrors = errs;
  let msg = '';
  if (tracks.length < 2) msg = '至少需要 2 条白噪音音频';
  else if (tracks.length > 7) msg = '最多 7 条白噪音音频';
  else if (errs.some(Boolean)) msg = '存在无效或重复音频，请检查标红行';
  refreshFeaturedAudioPage();
  if (msg) {
    const row = $('.row-error');
    if (row && row.scrollIntoView) row.scrollIntoView({ block: 'center', behavior: 'smooth' });
    if (showToast) toast(msg, 'error');
    return false;
  }
  return true;
}
function moveFeaturedAudio(i, dir) {
  const it = currentFeaturedAudio(); if (!it) return;
  const tr = it.refTracks; const j = i + dir;
  if (j < 0 || j >= tr.length) return;
  const t = tr[i]; tr[i] = tr[j]; tr[j] = t;
  UI.faErrors = []; refreshFeaturedAudioPage();
}
function openFeaturedAudioModal() {
  const it = currentFeaturedAudio(); if (!it) return;
  if ((it.refTracks || []).length >= 7) { toast('最多 7 条白噪音音频', 'error'); return; }
  openModal({
    title: '添加白噪音',
    body: '<div class="fgrid" style="padding-top:14px">' +
      '<div class="fitem full" data-field="faId"><div class="label"><span class="req">*</span>白噪音音频 ID</div><input type="text" id="fa-id" placeholder="输入已启用的白噪音单曲 ID，如 525"><div class="hint">自动带出音频名称/时长；只能引用普通白噪音单曲</div><div class="err-msg">请输入有效的白噪音音频 ID</div></div>' +
      '<div class="fitem"><div class="label">音频名称</div><input type="text" id="fa-name" readonly placeholder="输入 ID 后自动带出"></div>' +
      '<div class="fitem"><div class="label">音频时长</div><input type="text" id="fa-dur" readonly placeholder="输入 ID 后自动带出"></div>' +
    '</div>',
    footer: '<button class="btn" data-act="modal-close">取消</button><button class="btn primary" data-act="fa-audio-save">保存</button>',
    onMount: function () {
      const inp = $('#fa-id');
      if (inp) inp.addEventListener('input', function () {
        const c = findContent(inp.value);
        $('#fa-name').value = c ? c.name : '';
        $('#fa-dur').value = c ? (c.audioDuration || '') : '';
      });
    }
  });
}
function saveFeaturedAudioModal() {
  const it = currentFeaturedAudio(); if (!it) return;
  const id = ($('#fa-id').value || '').trim();
  const err = function (msg) {
    const box = $('[data-field="faId"]');
    if (box) { box.classList.add('has-error'); const e = box.querySelector('.err-msg'); if (e) e.textContent = msg; }
    toast(msg, 'error');
  };
  if (!id) return err('请输入白噪音音频 ID');
  const c = findContent(id);
  if (!c) return err('内容不存在，请输入有效的白噪音音频 ID');
  if (c.status === 'off') return err('该内容已禁用，不能引用');
  if (c.kind !== 'single' || c.legacyType !== '白噪音' || c.topFeatured) return err('只能引用普通白噪音单曲');
  if ((it.refTracks || []).some(function (t) { return String(t.contentId) === String(c.id); })) return err('该音频已在本精选白噪音内，不可重复');
  it.refTracks = it.refTracks || [];
  it.refTracks.push({ contentId: c.id, name: c.name, duration: c.audioDuration || '' });
  UI.faErrors = [];
  closeModal();
  refreshFeaturedAudioPage();
  toast('已添加白噪音音频');
}

/* =========================================================
   混音配置
   ========================================================= */
function whiteCandidates() {
  return CONTENT.filter(function (c) {
    return c.kind === 'single' && c.legacyType === '白噪音' && !c.topFeatured && c.status === 'on';
  });
}
function mixTrackSummary(mix) {
  const names = (mix.trackIds || []).map(function (id) {
    const c = findContent(id);
    return c ? c.name : ('ID ' + id);
  });
  return '共 ' + names.length + ' 条 · ' + names.join(' / ');
}
function mixRowsHTML() {
  if (!MIXES.length) return '<tr><td colspan="6"><div class="empty-tip">暂无混音，点击「添加混音」新增</div></td></tr>';
  return MIXES.map(function (m) {
    return '<tr data-mix-id="' + m.id + '">' +
      '<td class="mono"><b>' + esc(m.id) + '</b></td>' +
      '<td>' + (mediaOf(m.cover) ? thumbHTML(m.cover) : '<span class="tag tag-gray">未配置</span>') + '</td>' +
      '<td>' + esc(mixTrackSummary(m)) + '</td>' +
      '<td><span class="tag tag-teal">' + esc(m.effect || '—') + '</span></td>' +
      '<td>' + esc(m.updated || '—') + '</td>' +
      '<td><div class="ops"><a data-act="mix-edit" data-id="' + m.id + '">编辑</a><a class="danger" data-act="mix-del" data-id="' + m.id + '">删除</a></div></td></tr>';
  }).join('');
}
function mixPageHTML() {
  return '<div class="page"><div class="card"><div class="card-head"><div class="card-title"><span class="bar"></span>混音配置列表 <span class="card-sub">混音 = 封面 + 2–7 条已启用普通白噪音；当前共 ' + MIXES.length + ' 条</span></div>' +
    '<div class="head-actions"><button class="btn sm" data-act="mix-refresh">刷新</button><button class="btn primary" data-act="mix-add">＋ 添加混音</button></div></div>' +
    '<div class="table-wrap"><table class="grid"><colgroup><col style="width:110px"><col style="width:90px"><col><col style="width:120px"><col style="width:160px"><col style="width:120px"></colgroup>' +
    '<thead><tr><th>混音ID</th><th>封面</th><th>白噪音音频</th><th>功效</th><th>更新时间</th><th>操作</th></tr></thead>' +
    '<tbody id="mixTbody">' + mixRowsHTML() + '</tbody></table></div>' +
    '<div class="card-foot-note">混音仅配置封面与白噪音音频 ID（多选，2–7 条，不可重复）；封面建议 1080×1080，静态≤2MB / GIF≤5MB，不强制比例。</div></div></div>';
}
function bindMixPage() {}
function refreshMixPage() {
  const tb = $('#mixTbody');
  if (!tb) return;
  tb.innerHTML = mixRowsHTML();
  if (!UI.modal) renderReviewNotes();
}
function openMixModal(id) {
  const isEdit = id != null;
  const m = isEdit ? MIXES.find(function (x) { return x.id === id; }) : { cover: null, trackIds: [] };
  if (!m) return;
  const initTracks = (m.trackIds || []).map(function (id) {
    const c = findContent(id);
    return { id: String(id), name: c ? c.name : '', duration: c ? (c.audioDuration || '') : '' };
  });
  while (initTracks.length < 2) initTracks.push({ id: '', name: '', duration: '' });
  openModal({
    title: isEdit ? '编辑混音' : '添加混音',
    ctx: { type: 'mix', id: id, upload_mixCover: mediaOf(m.cover), mixTracks: initTracks, mixTrackErrors: [] },
    body: '<div class="fgrid" style="padding-top:14px">' +
      '<div class="fitem full" data-field="mixCover"><div class="label"><span class="req">*</span>封面</div><div class="upload-box"><div class="up-preview" id="up-mixCover-preview"></div><div class="up-meta"><div>建议 1080×1080，不强制比例；静态≤2MB / GIF≤5MB</div><div class="up-actions"><button class="btn sm primary" data-act="pick-upload" data-target="mixCover">选择文件</button><button class="btn sm" data-act="clear-upload" data-target="mixCover">清除</button></div><div class="up-name" id="up-mixCover-name"></div></div><input type="file" id="up-mixCover-input" accept="image/jpeg,image/png,image/webp,image/gif" hidden></div><div class="err-msg">请上传混音封面</div></div>' +
      '<div class="fitem full" data-field="mixTracks"><div class="label"><span class="req">*</span>白噪音 ID（2–7 条）</div><div id="mix-track-list"></div><div style="margin-top:10px;display:flex;align-items:center;gap:10px"><button class="btn sm primary" data-act="mix-track-add">＋ 添加一条</button><span class="muted" style="font-size:11.5px" id="mix-track-count">共 2 条</span></div><div class="hint">每行输入已启用普通白噪音 ID，自动带出名称/时长；至少 2 条、最多 7 条，不可重复</div><div class="err-msg">请填写 2–7 条有效白噪音音频</div></div>' +
      '<div class="fitem full" data-field="mixEffect"><div class="label"><span class="req">*</span>功效</div><div class="radio-row">' + EFFECTS.map(function (x) { return radio('mix-effect', x, m.effect, false); }).join('') + '</div><div class="err-msg">请选择功效</div></div>' +
    '</div>',
    footer: '<button class="btn" data-act="modal-close">取消</button><button class="btn primary" data-act="mix-save">保存</button>',
    onMount: function () {
      renderUploadPreview('mixCover');
      bindUploadInput('mixCover', UPLOAD_LIMIT.mixCover);
      renderMixTracks();
      const root = $('#modal');
      if (root) root.addEventListener('input', function (e) {
        const t = e.target;
        if (!t || t.dataset.mixTrack == null) return;
        const i = parseInt(t.dataset.mixTrack, 10);
        const tr = (UI.modal.mixTracks || [])[i];
        if (!tr) return;
        tr.id = t.value;
        const c = findContent(t.value);
        tr.name = c ? c.name : '';
        tr.duration = c ? (c.audioDuration || '') : '';
        const n = $('#mix-name-' + i); if (n) n.value = tr.name;
        const d = $('#mix-dur-' + i); if (d) d.value = tr.duration;
      });
    }
  });
}
function mixTrackRowsHTML() {
  const tracks = (UI.modal && UI.modal.mixTracks) || [];
  const errs = (UI.modal && UI.modal.mixTrackErrors) || [];
  return '<div class="series-wrap"><table class="series-table mix-track-table"><colgroup><col style="width:44px"><col style="width:150px"><col style="width:200px"><col style="width:110px"><col style="width:130px"></colgroup><thead><tr><th class="col-center">序号</th><th>白噪音音频 ID</th><th>音频名称</th><th>音频时长</th><th class="col-center">操作</th></tr></thead><tbody>' +
    tracks.map(function (t, i) {
      return '<tr data-mix-track-row="' + i + '" class="' + (errs[i] ? 'row-error' : '') + '">' +
        '<td class="col-center">' + (i + 1) + '</td>' +
        '<td><input type="text" data-mix-track="' + i + '" value="' + esc(t.id) + '" placeholder="如 526">' + (errs[i] ? '<span class="rank-err">' + esc(errs[i]) + '</span>' : '') + '</td>' +
        '<td><input type="text" id="mix-name-' + i + '" value="' + esc(t.name || '') + '" readonly placeholder="自动带出"></td>' +
        '<td><input type="text" id="mix-dur-' + i + '" value="' + esc(t.duration || '') + '" readonly placeholder="自动带出"></td>' +
        '<td class="col-center nowrap"><button class="icon-btn" data-act="mix-track-up" data-i="' + i + '">↑</button><button class="icon-btn" data-act="mix-track-down" data-i="' + i + '">↓</button><button class="icon-btn" data-act="mix-track-del" data-i="' + i + '">×</button></td></tr>';
    }).join('') + '</tbody></table></div>';
}
function renderMixTracks() {
  if (!UI.modal) return;
  const box = $('#mix-track-list'); if (box) box.innerHTML = mixTrackRowsHTML();
  const cnt = $('#mix-track-count'); if (cnt) cnt.textContent = '共 ' + ((UI.modal.mixTracks || []).length) + ' 条';
}
function addMixTrack() {
  UI.modal.mixTracks = UI.modal.mixTracks || [];
  if (UI.modal.mixTracks.length >= 7) { toast('最多 7 条音频', 'error'); return; }
  UI.modal.mixTracks.push({ id: '', name: '', duration: '' });
  UI.modal.mixTrackErrors = [];
  renderMixTracks();
}
function delMixTrack(i) { UI.modal.mixTracks.splice(i, 1); UI.modal.mixTrackErrors = []; renderMixTracks(); }
function moveMixTrack(i, dir) {
  const tr = UI.modal.mixTracks; const j = i + dir;
  if (j < 0 || j >= tr.length) return;
  const t = tr[i]; tr[i] = tr[j]; tr[j] = t;
  UI.modal.mixTrackErrors = [];
  renderMixTracks();
}
function saveMix() {
  const cover = UI.modal.upload_mixCover;
  const tracks = UI.modal.mixTracks || [];
  const showErr = function (field, msg) {
    const box = $('[data-field="' + field + '"]');
    if (box) { box.classList.add('has-error'); const e = box.querySelector('.err-msg'); if (e) e.textContent = msg; }
    toast(msg, 'error');
  };
  ['mixCover', 'mixTracks', 'mixEffect'].forEach(function (f) { const b = $('[data-field="' + f + '"]'); if (b) b.classList.remove('has-error'); });
  if (!cover || !cover.src) return showErr('mixCover', '请上传混音封面');
  const effect = (($('#modal input[name="mix-effect"]:checked') || {}).value) || '';
  if (!effect) return showErr('mixEffect', '请选择功效');
  const errs = tracks.map(function (t) {
    const id = String(t.id || '').trim();
    if (!id) return '请输入白噪音 ID';
    const c = findContent(id);
    if (!c) return '内容不存在';
    if (c.status === 'off') return '内容已禁用';
    if (c.kind !== 'single' || c.legacyType !== '白噪音' || c.topFeatured) return '仅支持已启用普通白噪音单曲';
    return '';
  });
  const seen = {};
  tracks.forEach(function (t, i) {
    const id = String(t.id || '').trim();
    if (errs[i]) return;
    if (seen[id]) errs[i] = '与第 ' + seen[id] + ' 条重复';
    else seen[id] = i + 1;
  });
  UI.modal.mixTrackErrors = errs;
  renderMixTracks();
  let msg = '';
  if (tracks.length < 2) msg = '至少需要 2 条白噪音音频';
  else if (tracks.length > 7) msg = '最多 7 条白噪音音频';
  else if (errs.some(Boolean)) msg = '存在无效或重复音频，请检查标红行';
  if (msg) {
    const row = $('.row-error');
    if (row && row.scrollIntoView) row.scrollIntoView({ block: 'center', behavior: 'smooth' });
    return showErr('mixTracks', msg);
  }
  const ids = tracks.map(function (t) { return Number(String(t.id).trim()); });
  const data = { cover: cover, trackIds: ids, effect: effect, updated: NOW };
  if (UI.modal.id == null) {
    const nid = 'MIX' + String(mixSeed++).padStart(3, '0');
    MIXES.push(Object.assign({ id: nid }, data));
    toast('混音已添加');
  } else {
    Object.assign(MIXES.find(function (x) { return x.id === UI.modal.id; }), data);
    toast('混音已保存');
  }
  closeModal();
  if (UI.active === 'mix') refreshMixPage(); else navigate('mix');
}
function confirmDeleteMix(id) {
  openModal({
    title: '删除混音',
    body: '<div style="padding:18px 4px;font-size:13px;color:#4a5563">确认删除混音 <b>' + esc(id) + '</b>？删除后不可恢复。</div>',
    footer: '<button class="btn" data-act="modal-close">取消</button><button class="btn primary" data-act="mix-del-confirm" data-id="' + id + '">删除</button>'
  });
}

/* =========================================================
   手动返款：列表页
   ========================================================= */
function mrFiltered() {
  const f = UI.mr.filter;
  return MR_DATA.filter(function (r) {
    if (f.orderNo && r.orderNo !== f.orderNo) return false;
    if (f.uid && r.uid !== f.uid) return false;
    if (f.status && r.status !== f.status) return false;
    return true;
  }).sort(function (a, b) {
    if (a.submitTime !== b.submitTime) return a.submitTime < b.submitTime ? 1 : -1;
    if (a.id !== b.id) return a.id < b.id ? 1 : -1;
    return 0;
  });
}
function readMrFilter() {
  UI.mr.filter = {
    orderNo: String(($('#mr-f-order') || {}).value || '').trim(),
    uid: String(($('#mr-f-uid') || {}).value || '').trim(),
    status: ($('#mr-f-status') || {}).value || ''
  };
}
function mrRowHTML(r) {
  const st = MR_STATUS.find(function (s) { return s.key === r.status; }) || MR_STATUS[0];
  return '<tr>' +
    '<td><span class="mono">' + esc(r.id) + '</span></td>' +
    '<td><span class="mono" title="' + esc(r.orderNo) + '">' + esc(r.orderNo) + '</span></td>' +
    '<td>' + esc(r.uid) + '</td>' +
    '<td>' + (r.waterNo ? '<span class="mono">' + esc(r.waterNo) + '</span>' : '<span class="muted">—</span>') + '</td>' +
    '<td style="text-align:right"><b>¥' + Number(r.amount).toFixed(2) + '</b></td>' +
    '<td>' + esc(r.alipayName) + '</td>' +
    '<td><span class="mono">' + esc(r.alipayAccount) + '</span></td>' +
    '<td>' + esc(r.orderType) + '</td>' +
    '<td><span class="tag ' + st.cls + '">' + st.label + '</span></td>' +
    '<td>' + esc(r.submitter) + '</td>' +
    '<td class="nowrap">' + esc(r.submitTime) + '</td></tr>';
}
function mrPagerHTML(page, pages) {
  let h = '<span class="page-btn' + (page <= 1 ? ' disabled' : '') + '"' + (page <= 1 ? '' : ' data-act="mr-page" data-p="' + (page - 1) + '"') + '>‹</span>';
  for (let i = 1; i <= pages; i++) {
    h += i === page
      ? '<span class="page-btn active">' + i + '</span>'
      : '<span class="page-btn" data-act="mr-page" data-p="' + i + '">' + i + '</span>';
  }
  h += '<span class="page-btn' + (page >= pages ? ' disabled' : '') + '"' + (page >= pages ? '' : ' data-act="mr-page" data-p="' + (page + 1) + '"') + '>›</span>';
  return h;
}
function manualRefundPageHTML() {
  const f = UI.mr.filter;
  const opt = function (v, label, cur) { return '<option value="' + v + '"' + (cur === v ? ' selected' : '') + '>' + label + '</option>'; };
  const all = mrFiltered();
  const total = all.length;
  const pages = Math.max(1, Math.ceil(total / MR_PAGE));
  const page = Math.min(Math.max(1, UI.mr.page), pages);
  const rows = all.slice((page - 1) * MR_PAGE, page * MR_PAGE);
  return '<div class="page">' +
    '<div class="query-card">' +
      '<div class="qf" style="width:220px"><input type="text" id="mr-f-order" placeholder="订单号（精确匹配）" value="' + esc(f.orderNo) + '"></div>' +
      '<div class="qf" style="width:160px"><input type="text" id="mr-f-uid" placeholder="用户 ID" value="' + esc(f.uid) + '"></div>' +
      '<div class="qf" style="width:180px"><select id="mr-f-status">' + opt('', '执行状态：全部', f.status) +
        MR_STATUS.map(function (s) { return opt(s.key, s.label, f.status); }).join('') + '</select></div>' +
      '<div class="q-actions">' +
        '<button class="btn primary" data-act="mr-search">查询</button>' +
        '<button class="btn" data-act="mr-reset">重置</button>' +
      '</div>' +
    '</div>' +
    '<div class="card"><div class="card-head"><div class="card-title"><span class="bar"></span>手动返款 <span class="card-sub">共 <b>' + total + '</b> 条 · 按每笔返款订单展示一行，金额为该笔订单本次返款额</span></div>' +
      '<div class="head-actions"><button class="btn primary" data-act="mr-add">＋ 新增手动返款</button></div></div>' +
      '<div class="table-wrap"><table class="grid" style="min-width:1094px"><colgroup>' +
        '<col style="width:80px"><col style="width:160px"><col style="width:76px"><col style="width:126px"><col style="width:86px">' +
        '<col style="width:96px"><col style="width:100px"><col style="width:84px"><col style="width:96px"><col style="width:68px"><col style="width:122px">' +
      '</colgroup><thead><tr>' +
        '<th>记录编号</th><th>订单号</th><th>用户 ID</th><th>退款水单号</th><th style="text-align:right">返款金额</th>' +
        '<th>支付宝用户名</th><th>支付宝账号</th><th>订单类型</th><th>执行状态</th><th>提交人</th><th>提交时间</th>' +
      '</tr></thead><tbody>' +
        (rows.length ? rows.map(mrRowHTML).join('') : '<tr><td colspan="11"><div class="empty-tip">暂无返款记录</div></td></tr>') +
      '</tbody></table></div>' +
      '<div class="pagination"><span>共 <b>' + total + '</b> 条</span><div class="pager">' + mrPagerHTML(page, pages) + '</div></div>' +
      '<div class="card-foot-note">列表不提供打款、批量重试、删除记录；执行状态为真实处理结果，提交成功只代表申请已受理并进入「手退款审核」，不代表已打款。</div>' +
    '</div></div>';
}
function bindManualRefundPage() {
  ['mr-f-order', 'mr-f-uid'].forEach(function (id) {
    const el = $('#' + id);
    if (!el) return;
    el.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      readMrFilter(); UI.mr.page = 1; renderPage();
    });
  });
}

/* =========================================================
   手动返款：新增申请（输入 UID 自动带出订单）
   ========================================================= */
function maskAccount(v) {
  const s = String(v || '');
  if (/^1\d{10}$/.test(s)) return s.slice(0, 3) + '****' + s.slice(7);
  if (s.length > 6) return s.slice(0, 3) + '****' + s.slice(-3);
  return s;
}
function mrStateTag(state) {
  const m = MR_ORDER_STATE[state] || { cls: 'tag-gray' };
  return '<span class="tag ' + m.cls + '">' + esc(state) + '</span>';
}
function mrOrderRowsHTML() {
  const rows = (UI.modal && UI.modal.rows) || [];
  const errs = (UI.modal && UI.modal.rowErrors) || [];
  if (!rows.length) {
    const uid = (UI.modal && UI.modal.uid) || '';
    const msg = !uid ? '输入用户 ID 后自动带出该用户全部订单' : (MR_USERS[uid] ? '该用户名下暂无订单' : '用户不存在');
    return '<div class="empty-tip">' + msg + '</div>';
  }
  return '<div class="series-wrap"><table class="series-table" style="min-width:620px"><colgroup>' +
    '<col style="width:40px"><col style="width:150px"><col style="width:100px"><col style="width:86px"><col style="width:108px"><col style="width:50px">' +
    '</colgroup><thead><tr><th class="col-center">#</th><th>订单号</th><th>订单类型</th><th>订单状态</th><th>返款金额（元）</th><th class="col-center">操作</th></tr></thead><tbody>' +
    rows.map(function (r, i) {
      return '<tr data-mr-row="' + i + '" class="' + (errs[i] ? 'row-error' : '') + '">' +
        '<td class="col-center">' + (i + 1) + '</td>' +
        '<td><span class="mono">' + esc(r.orderNo) + '</span></td>' +
        '<td>' + esc(r.orderType) + '</td>' +
        '<td>' + mrStateTag(r.orderState) + '</td>' +
        '<td><input type="text" data-mr-k="amount" data-mr-i="' + i + '" value="' + esc(r.amount) + '" placeholder="0.00">' +
          (errs[i] ? '<span class="rank-err">' + esc(errs[i]) + '</span>' : '') + '</td>' +
        '<td class="col-center"><button class="icon-btn" data-act="mr-order-del" data-i="' + i + '"' +
          (rows.length <= 1 ? ' disabled title="至少保留一笔订单"' : '') + '>×</button></td></tr>';
    }).join('') + '</tbody></table></div>';
}
function mrTotals() {
  const rows = (UI.modal && UI.modal.rows) || [];
  let sum = 0, bad = 0;
  rows.forEach(function (r) {
    const v = String(r.amount || '').trim();
    if (!/^\d+(\.\d{1,2})?$/.test(v) || Number(v) <= 0) { bad++; return; }
    sum += Number(v);
  });
  return { n: rows.length, sum: sum, bad: bad };
}
function updateMrSummary() {
  const el = $('#mr-summary');
  if (!el) return;
  const t = mrTotals();
  if (!t.n) { el.innerHTML = ''; return; }
  el.innerHTML = t.bad
    ? '共 ' + t.n + ' 笔订单 · <span style="color:var(--red)">' + t.bad + ' 笔金额未填或非法</span>'
    : '共 ' + t.n + ' 笔订单，合计返款 <b>¥' + t.sum.toFixed(2) + '</b>';
}
function renderMrRows() {
  if (!UI.modal) return;
  const box = $('#mr-order-list');
  if (box) box.innerHTML = mrOrderRowsHTML();
  updateMrSummary();
}
// 输入 UID 后整批带出该用户订单：订单号、订单类型、订单状态只读，金额默认取可返金额
function mrLoadOrders(uid) {
  if (!UI.modal) return;
  UI.modal.uid = uid;
  UI.modal.rows = mrOrdersOf(uid).map(function (o) {
    return { orderNo: o.orderNo, orderType: o.orderType, orderState: o.orderState, amount: String(o.refundable), refundable: o.refundable };
  });
  UI.modal.rowErrors = [];
  renderMrRows();
}
function openManualRefundModal() {
  openModal({
    title: '新增手动返款',
    ctx: { type: 'manualRefund', uid: '', rows: [], rowErrors: [], dirty: false },
    body: '<div class="branch-tip" style="margin:16px 0 2px"><b>规则</b><span>输入用户 ID 后自动带出该用户全部订单，客服只需删除不需要的订单；一次申请只填一个用户和一组支付宝收款信息。</span></div>' +
      '<div class="fgrid" style="padding-top:12px">' +
        '<div class="fitem" data-field="uid"><div class="label"><span class="req">*</span>用户 ID</div>' +
          '<input type="text" id="mr-uid" placeholder="填写后自动带出该用户订单"><div class="hint">演示 UID：31820457（5 笔）、40218833（3 笔）、50913322（2 笔）</div><div class="err-msg">请输入用户 ID</div></div>' +
        '<div class="fitem" data-field="alipayName"><div class="label"><span class="req">*</span>支付宝用户名</div>' +
          '<input type="text" id="mr-name" placeholder="收款人姓名"><div class="err-msg">请输入支付宝用户名</div></div>' +
        '<div class="fitem" data-field="alipayAccount"><div class="label"><span class="req">*</span>支付宝账号</div>' +
          '<input type="text" id="mr-acc" placeholder="手机号或邮箱"><div class="hint">不要求与 APP 注册手机号相同</div><div class="err-msg">请输入支付宝账号</div></div>' +
        '<div class="fitem" data-field="refundReason"><div class="label"><span class="req">*</span>退款原因</div>' +
          '<select id="mr-reason"><option value="">请选择退款原因</option>' + optionList(MR_REFUND_REASONS, '') + '</select><div class="err-msg">请选择退款原因</div></div>' +
        '<div class="fitem" data-field="channel"><div class="label">返款渠道</div>' +
          '<div style="height:32px;display:flex;align-items:center;gap:8px"><span class="tag tag-teal">支付宝</span><span class="muted" style="font-size:11.5px">固定渠道，无需选择</span></div></div>' +
      '</div>' +
      '<div class="form-section" style="margin-top:8px"><div class="section-head"><span class="sec-bar"></span>返款订单<span class="sec-tip">按 UID 自动带出，删除不需要的行即可</span></div>' +
        '<div class="fitem full" data-field="mrOrders"><div id="mr-order-list"></div>' +
          '<div style="margin-top:10px;display:flex;align-items:center;gap:12px;flex-wrap:wrap">' +
            '<span class="hint" style="margin:0">订单类型与订单状态随订单带出、不可修改；只有「未提交」的订单可以返款，未处理与返款成功需删除本行。</span>' +
            '<span class="muted" style="font-size:11.5px;margin-left:auto" id="mr-summary"></span></div>' +
          '<div class="err-msg">请检查标红订单行</div></div>' +
      '</div>',
    footer: '<button class="btn" data-act="mr-cancel">取消</button><button class="btn primary" data-act="mr-submit">确认提交</button>',
    onMount: bindMrForm
  });
}
function bindMrForm() {
  renderMrRows();
  const root = $('#modal');
  if (!root) return;
  const uidEl = $('#mr-uid');
  if (uidEl) {
    let timer = null;
    const syncUid = function () {
      if (!UI.modal) return;
      const v = String(uidEl.value || '').trim();
      if (v === UI.modal.uid) return;
      UI.modal.dirty = true;
      if (!v || !MR_USERS[v]) {
        UI.modal.uid = v;
        UI.modal.rows = [];
        UI.modal.rowErrors = [];
        renderMrRows();
        return;
      }
      mrLoadOrders(v);
    };
    uidEl.addEventListener('input', function () {
      const box = uidEl.closest('.fitem');
      if (box) box.classList.remove('has-error');
      clearTimeout(timer);
      timer = setTimeout(syncUid, 320);
    });
    uidEl.addEventListener('blur', syncUid);
  }
  ['mr-name', 'mr-acc', 'mr-reason'].forEach(function (id) {
    const el = $('#' + id);
    if (!el) return;
    const markDirty = function () {
      if (UI.modal) UI.modal.dirty = true;
      const box = el.closest('.fitem');
      if (box) box.classList.remove('has-error');
    };
    el.addEventListener('input', markDirty);
    el.addEventListener('change', markDirty);
  });
  const onEdit = function (e) {
    const t = e.target;
    if (!t || t.dataset.mrK == null) return;
    if (!UI.modal) return;
    UI.modal.dirty = true;
    const i = parseInt(t.dataset.mrI, 10);
    if (!UI.modal.rows[i]) return;
    UI.modal.rows[i][t.dataset.mrK] = t.value;
    UI.modal.rowErrors = [];
    $$('.rank-err', root).forEach(function (n) { n.remove(); });
    $$('tr.row-error', root).forEach(function (n) { n.classList.remove('row-error'); });
    updateMrSummary();
  };
  root.addEventListener('input', onEdit);
  root.addEventListener('change', onEdit);
}
function delMrOrder(i) {
  if (!UI.modal || UI.modal.rows.length <= 1) return;
  UI.modal.rows.splice(i, 1);
  UI.modal.rowErrors = [];
  UI.modal.dirty = true;
  renderMrRows();
}
function mrRowError(r) {
  if (r.orderState === '返款成功') return '该单已返款成功，请删除本行';
  if (r.orderState === '未处理') return '该单已提交待处理，请删除本行';
  const amt = String(r.amount || '').trim();
  if (!amt) return '请输入返款金额';
  if (!/^\d+(\.\d{1,2})?$/.test(amt) || Number(amt) <= 0) return '金额需大于 0 且最多两位小数';
  if (Number(amt) > r.refundable) return '超出可返金额 ¥' + Number(r.refundable).toFixed(2);
  return '';
}
function mrShowErr(field, msg) {
  const box = $('[data-field="' + field + '"]');
  if (box) {
    box.classList.add('has-error');
    const e = box.querySelector('.err-msg');
    if (e) e.textContent = msg;
  }
  toast(msg, 'error');
}
function clearMrErrors() {
  $$('#modal .fitem.has-error').forEach(function (n) { n.classList.remove('has-error'); });
  $$('#modal .rank-err').forEach(function (n) { n.remove(); });
  $$('#modal tr.row-error').forEach(function (n) { n.classList.remove('row-error'); });
}
function saveManualRefund() {
  if (!UI.modal) return;
  clearMrErrors();
  const uid = String(($('#mr-uid') || {}).value || '').trim();
  const name = String(($('#mr-name') || {}).value || '').trim();
  const acc = String(($('#mr-acc') || {}).value || '').trim();
  const reason = String(($('#mr-reason') || {}).value || '').trim();
  const rows = UI.modal.rows || [];
  UI.modal.rowErrors = [];
  if (!uid) return mrShowErr('uid', '请输入用户 ID');
  if (!MR_USERS[uid]) return mrShowErr('uid', '用户不存在');
  if (!name) return mrShowErr('alipayName', '请输入支付宝用户名');
  if (!acc) return mrShowErr('alipayAccount', '请输入支付宝账号');
  if (!reason) return mrShowErr('refundReason', '请选择退款原因');
  if (!rows.length) return mrShowErr('mrOrders', '未匹配到订单，请确认用户 ID');
  const errs = rows.map(function (r) { return mrRowError(r); });
  if (errs.some(Boolean)) {
    UI.modal.rowErrors = errs;
    renderMrRows();
    const bad = $('#modal tr.row-error');
    if (bad && bad.scrollIntoView) bad.scrollIntoView({ block: 'center', behavior: 'smooth' });
    return mrShowErr('mrOrders', '存在不可返或金额非法的订单，整单不会提交');
  }
  const btn = $('[data-act="mr-submit"]');
  if (btn) { btn.disabled = true; btn.textContent = '提交中…'; }
  setTimeout(function () {
    if (!UI.modal) return;
    const id = 'MR' + String(mrSeed++).padStart(4, '0');
    rows.forEach(function (r) {
      MR_DATA.push({
        id: id,
        orderNo: String(r.orderNo),
        uid: uid,
        waterNo: '',
        amount: Number(String(r.amount).trim()),
        alipayName: name,
        alipayAccount: maskAccount(acc),
        refundReason: reason,
        orderType: r.orderType,
        status: 'open',
        submitter: '王琳',
        submitTime: NOW
      });
    });
    rows.forEach(function (r) {
      const o = MR_ORDERS.find(function (x) { return x.orderNo === r.orderNo; });
      if (o) o.orderState = '未处理';
    });
    closeModal();
    UI.mr.filter = { orderNo: '', uid: '', status: 'open' };
    UI.mr.page = 1;
    if (UI.active === 'orderManualRefund') renderPage(); else navigate('orderManualRefund');
    toast('提交成功，已进入「手退款审核」；执行状态为「未处理」');
  }, 320);
}

/* =========================================================
   活动管理 · 挑战赛配置
   ========================================================= */
const CHG_H5_BASE = 'https://h5-web-pro.navoinfo.cn/pages/index/index';
const CHG_CHECKIN_MODES = ['睡眠报告'];
const CHG_RULE_PLATFORMS = ['IOS', '鸿蒙', '华为', '安卓其他'];

let chgRuleIdSeed = 1004;
const CHALLENGE_RULES = [
  {
    id: 1001,
    name: '10天连续5天睡眠报告返现规则',
    platforms: ['IOS', '鸿蒙', '华为', '安卓其他'],
    checkInModes: ['睡眠报告'],
    continuous: '是',
    startDate: '',
    endDate: '',
    checkInStart: '',
    checkInEnd: '',
    challengeDays: 10,
    checkInDays: 5,
    monitorMinutes: null,
    audioMinutes: null,
    ruleCopy: '1. 报名成功后即开启 10 天挑战窗口期；\n2. 窗口期内任意连续 5 天每日产出 1 份有效睡眠报告即视为达标；\n3. 达标后 3 个工作日内按原支付路径全额返现。',
    incentive: { incentiveType: '全额退款', giftMap: {} }
  },
  {
    id: 1002,
    name: '21天好眠睡眠报告规则',
    platforms: ['IOS', '华为', '安卓其他'],
    checkInModes: ['睡眠报告'],
    continuous: '否',
    startDate: '2026-12-01',
    endDate: '2026-12-31',
    checkInStart: '',
    checkInEnd: '',
    challengeDays: 21,
    checkInDays: 15,
    monitorMinutes: null,
    audioMinutes: null,
    ruleCopy: '1. 21 天挑战期内累计完成 15 天打卡任务；\n2. 每日产出 1 份有效睡眠报告并进入打卡页点击打卡即达标；\n3. 达标后 3 天内可在「领取会员」与「全额退款」中二选一。',
    incentive: { incentiveType: '赠送会员', giftMap: { '5169': '3802' } }
  },
  {
    id: 1003,
    name: '新人7天连续5天早睡报告规则',
    platforms: ['IOS', '鸿蒙', '华为', '安卓其他'],
    checkInModes: ['睡眠报告'],
    continuous: '是',
    startDate: '2026-11-15',
    endDate: '2027-01-15',
    checkInStart: '20:00',
    checkInEnd: '23:00',
    challengeDays: 7,
    checkInDays: 5,
    monitorMinutes: null,
    audioMinutes: null,
    ruleCopy: '1. 仅限新用户参与，7 天内连续 5 天产出有效睡眠报告即达标；\n2. 达标后享全额退款 + 额外赠送 7 天 VIP 会员。',
    incentive: { incentiveType: '全额退款 + 赠送会员', giftMap: { '5166': '3801' } }
  }
];

const CHALLENGE_SKU_POOL = [
  { id: '5198', label: '5198_12个月超级会员挑战赛_168', name: '12个月超级会员挑战赛', price: 168, isChallenge: true, challengeRuleId: 1001, scene: '挑战赛H5 / 全屏弹窗' },
  { id: '5199', label: '5199_12个月普通会员挑战赛_98', name: '12个月普通会员挑战赛', price: 98, isChallenge: true, challengeRuleId: 1001, scene: '挑战赛H5 / 全屏弹窗' },
  { id: '5200', label: '5200_6个月超级会员挑战赛_88', name: '6个月超级会员挑战赛', price: 88, isChallenge: true, challengeRuleId: 1002, scene: '挑战赛H5' },
  { id: '5169', label: '5169_21天好眠挑战赛_58', name: '21天好眠挑战赛', price: 58, isChallenge: true, challengeRuleId: 1002, scene: '挑战赛H5 / 全屏弹窗' },
  { id: '5166', label: '5166_新人7天打卡全额返_38', name: '新人7天打卡全额返', price: 38, isChallenge: true, challengeRuleId: 1003, scene: '挑战赛H5 / 新人全屏' },
  { id: '5136', label: '5136_双十一0元得年卡挑战赛_128', name: '双十一0元得年卡挑战赛', price: 128, isChallenge: true, challengeRuleId: 1001, scene: '活动H5' },
  { id: '3241', label: '3241_连续包年VIP_98', name: '连续包年VIP（非挑战赛）', price: 98, isChallenge: false, challengeRuleId: null, scene: 'OB订阅页 / 订阅中心' }
];

function chgRuleById(ruleId) {
  if (!ruleId) return null;
  return CHALLENGE_RULES.find(function (r) { return String(r.id) === String(ruleId); }) || null;
}

function chgRuleSummaryObj(r) {
  if (!r) return '未关联挑战赛规则';
  const modes = (r.checkInModes || []).join(' + ') || '未设方式';
  const contTxt = r.continuous === '是' ? ('连续打卡 ' + r.checkInDays + ' 天') : ('累计打卡 ' + r.checkInDays + ' 天');
  const extras = [];
  if ((r.checkInModes || []).indexOf('睡眠报告') >= 0) extras.push('产出 ' + r.checkInDays + ' 份报告');
  if ((r.checkInModes || []).indexOf('睡眠监测') >= 0) extras.push('单次监测 ≥ ' + (r.monitorMinutes || 0) + ' 分钟');
  if ((r.checkInModes || []).indexOf('听音频') >= 0) extras.push('每日听音频 ≥ ' + (r.audioMinutes || 0) + ' 分钟');
  const timeWin = (r.checkInStart && r.checkInEnd) ? (' · 打卡时间 ' + r.checkInStart + '~' + r.checkInEnd) : ' · 打卡时间全天';
  return '总天数 ' + r.challengeDays + ' 天 · ' + contTxt + ' · ' + modes + (extras.length ? '（' + extras.join('；') + '）' : '') + timeWin;
}

function chgSkusByRule(ruleId) {
  return CHALLENGE_SKU_POOL.filter(function (s) {
    return s.isChallenge && String(s.challengeRuleId) === String(ruleId);
  });
}

const CHALLENGE_GIFT_SKU_POOL = [
  { id: '3801', label: '3801_7天VIP会员（SKU配置表）' },
  { id: '3802', label: '3802_30天VIP会员（SKU配置表）' },
  { id: '3803', label: '3803_90天VIP会员（SKU配置表）' },
  { id: '3804', label: '3804_12个月VIP会员（SKU配置表）' },
  { id: '3805', label: '3805_12个月超级会员（SKU配置表）' },
  { id: '5198', label: '5198_12个月超级会员挑战赛_168' },
  { id: '5199', label: '5199_12个月普通会员挑战赛_98' },
  { id: '5200', label: '5200_6个月超级会员挑战赛_88' }
];

function defaultIncentive() {
  return { incentiveType: '全额退款', giftMap: {} };
}

function chgMockImg(title, sub, c1, c2, w, h) {
  w = w || 320; h = h || 180;
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="' + c1 + '"/><stop offset="100%" stop-color="' + c2 + '"/></linearGradient></defs>' +
    '<rect width="' + w + '" height="' + h + '" rx="8" fill="url(#g)"/>' +
    '<text x="50%" y="46%" dominant-baseline="middle" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="700" font-size="' + Math.max(13, Math.round(h * 0.13)) + '">' + title + '</text>' +
    (sub ? '<text x="50%" y="68%" dominant-baseline="middle" text-anchor="middle" fill="rgba(255,255,255,.88)" font-family="sans-serif" font-size="' + Math.max(11, Math.round(h * 0.085)) + '">' + sub + '</text>' : '') +
    '</svg>';
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

function genChallengeCode() {
  const chars = '0123456789abcdef';
  let out = '';
  for (let i = 0; i < 12; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

function challengeUrl(item) {
  return CHG_H5_BASE + '?challengeId=' + item.id + '&challengeCode=' + item.code;
}

function chgSkuLabel(skuId) {
  if (!skuId) return '';
  const hit = CHALLENGE_SKU_POOL.find(function (s) { return s.id === String(skuId); });
  return hit ? hit.label : String(skuId);
}

function defaultRetainSide() {
  return {
    visible: '隐藏',
    skuLayout: '上下排列',
    skus: [{ skuId: '', selectedImg: '', unselectedImg: '' }],
    bgImg: ''
  };
}

let chgIdSeed = 10091;
const CHALLENGES = [
  {
    id: 10090,
    code: 'b77eb6a94f2c',
    title: '0元免费得12个月会员',
    internalName: '2026冬季年卡挑战赛-主推',
    checkInType: '睡眠报告',
    continuous: '是',
    startDate: '',
    endDate: '',
    challengeDays: 10,
    checkInDays: 5,
    durationReq: null,
    coverImg: chgMockImg('0元免费得12个月会员', '连续5天产出睡眠报告即可返现', '#0f9f9f', '#1d4ed8', 320, 160),
    status: 'on',
    page: {
      ruleImg: chgMockImg('活动规则', '挑战期规则说明与返现须知', '#f97316', '#ea580c', 360, 140),
      heroImg: chgMockImg('0元免费得12个月会员', '10天内连续打卡5天 · 达标全额返', '#0ea5a5', '#2563eb', 360, 210),
      skus: [
        { skuId: '5198', img: chgMockImg('12个月超级会员 · ¥168', '打卡成功全额返现 · 性价比最高', '#f59e0b', '#ea580c', 320, 110) },
        { skuId: '5199', img: chgMockImg('12个月普通会员 · ¥98', '打卡成功全额返现', '#10b981', '#0d9488', 320, 110) }
      ],
      detailImgs: [
        chgMockImg('活动规则说明', '01 报名解锁会员 → 02 10天内连续5天产出睡眠报告 → 03 全额返现', '#334155', '#1e293b', 360, 170),
        chgMockImg('常见问题 FAQ', '需在挑战期内连续产出 5 份睡眠报告', '#475569', '#334155', 360, 150)
      ],
      buyButtons: [
        { skuId: '5198', img: chgMockImg('¥0 立即参与超级会员挑战 >>', '', '#f97316', '#dc2626', 320, 56) }
      ],
      buttonBgColor: '#F97316'
    },
    retain: {
      cancel: {
        visible: '展示',
        skuLayout: '上下排列',
        skus: [
          { skuId: '5198', selectedImg: chgMockImg('已选 · 超级会员挑战 ¥168', '取消支付专属挽留', '#ea580c', '#c2410c', 260, 76), unselectedImg: chgMockImg('未选 · 超级会员挑战 ¥168', '', '#94a3b8', '#64748b', 260, 76) },
          { skuId: '5199', selectedImg: chgMockImg('已选 · 普通会员挑战 ¥98', '门槛更低', '#0f9f9f', '#0d9488', 260, 76), unselectedImg: chgMockImg('未选 · 普通会员挑战 ¥98', '', '#94a3b8', '#64748b', 260, 76) }
        ],
        bgImg: chgMockImg('真的要放弃0元拿年卡吗？', '限时保留本次报名资格', '#7c3aed', '#4f46e5', 300, 110)
      },
      close: {
        visible: '展示',
        skuLayout: '左右排列',
        skus: [
          { skuId: '5166', selectedImg: '', unselectedImg: '' }
        ],
        bgImg: chgMockImg('离开前送你新人轻挑战', '7天打卡同样全额返', '#0f766e', '#0d9488', 300, 110)
      }
    },
    incentive: {
      incentiveType: '全额退款',
      giftMap: {}
    }
  },
  {
    id: 10089,
    code: '91c4d0e82a17',
    title: '超级会员专属21天好眠挑战',
    internalName: 'SVIP-21天连续监测',
    checkInType: '睡眠监测',
    continuous: '否',
    startDate: '2026-12-01',
    endDate: '2026-12-31',
    challengeDays: 21,
    checkInDays: 15,
    durationReq: 360,
    coverImg: chgMockImg('21天好眠挑战赛', '累计15天睡眠监测≥360分钟', '#6366f1', '#4338ca', 320, 160),
    status: 'on',
    page: {
      heroImg: chgMockImg('21天好眠挑战赛', '累计完成15次睡眠监测即可达标', '#4f46e5', '#7c3aed', 360, 210),
      skus: [
        { skuId: '5169', img: chgMockImg('21天好眠挑战 · ¥58', '达标即返全额报名费', '#6366f1', '#4f46e5', 320, 110) }
      ],
      detailImgs: [
        chgMockImg('21天习惯养成计划', '不要求连续，21天内累计完成15次睡眠监测', '#312e81', '#1e1b4b', 360, 160)
      ],
      buyButtons: [
        { skuId: '5169', img: chgMockImg('立即报名 21天挑战赛 >>', '', '#4f46e5', '#6366f1', 320, 56) }
      ],
      buttonBgColor: '#4F46E5'
    },
    retain: {
      cancel: { visible: '隐藏', skuLayout: '上下排列', skus: [{ skuId: '5169', selectedImg: '', unselectedImg: '' }], bgImg: '' },
      close: { visible: '隐藏', skuLayout: '上下排列', skus: [{ skuId: '', selectedImg: '', unselectedImg: '' }], bgImg: '' }
    }
  },
  {
    id: 10088,
    code: '4f8a21c39e05',
    title: '新人7天早睡打卡挑战',
    internalName: '新人OB转介绍挑战赛',
    checkInType: '睡眠报告',
    continuous: '是',
    startDate: '2026-11-15',
    endDate: '2027-01-15',
    challengeDays: 7,
    checkInDays: 5,
    durationReq: null,
    coverImg: chgMockImg('新人7天早睡挑战', '连续5天产出睡眠报告', '#059669', '#047857', 320, 160),
    status: 'on',
    page: {
      heroImg: chgMockImg('新人7天早睡打卡', '低门槛体验，打卡全额返', '#10b981', '#059669', 360, 210),
      skus: [
        { skuId: '5166', img: chgMockImg('新人7天挑战 · ¥38', '连续5天达标返现', '#059669', '#047857', 320, 110) }
      ],
      detailImgs: [],
      buyButtons: [
        { skuId: '5166', img: '' }
      ],
      buttonBgColor: '#059669'
    },
    retain: { cancel: defaultRetainSide(), close: defaultRetainSide() }
  },
  {
    id: 10087,
    code: 'd390fa761b82',
    title: '双十一0元得年卡挑战赛',
    internalName: '双十一大促-待复盘',
    checkInType: '睡眠监测',
    continuous: '是',
    startDate: '2026-11-01',
    endDate: '2026-11-15',
    challengeDays: 30,
    checkInDays: 21,
    durationReq: 300,
    coverImg: chgMockImg('双十一0元得年卡', '30天内连续21天睡眠监测≥300分钟', '#e11d48', '#be123c', 320, 160),
    status: 'off',
    page: {
      heroImg: '',
      skus: [{ skuId: '', img: '' }],
      detailImgs: [],
      buyButtons: [{ skuId: '', img: '' }],
      buttonBgColor: '#E11D48'
    },
    retain: { cancel: defaultRetainSide(), close: defaultRetainSide() }
  }
];

function chgRuleReady(c) {
  if (!c || !c.title || !c.coverImg || !(c.challengeDays >= 1) || !(c.checkInDays >= 1)) return false;
  if (c.checkInType === '睡眠监测' && !(c.durationReq > 0)) return false;
  return true;
}

function chgPageReady(c) {
  const p = c && c.page;
  if (!p || !p.heroImg) return false;
  const hasSku = (p.skus || []).some(function (s) { return !!s.skuId; });
  const hasBtn = (p.buyButtons || []).some(function (b) { return !!b.skuId; });
  return hasSku && hasBtn;
}

function chgCanToggle(c) {
  return !!(c.title && chgPageReady(c));
}

function chgFiltered() {
  const f = UI.challenge.filter;
  const fid = (f.id || '').trim();
  const ftitle = (f.title || '').trim().toLowerCase();
  const fstatus = f.status || '';
  return CHALLENGES.filter(function (c) {
    if (fid && String(c.id).indexOf(fid) < 0) return false;
    if (ftitle && c.title.toLowerCase().indexOf(ftitle) < 0 && (c.internalName || '').toLowerCase().indexOf(ftitle) < 0) return false;
    if (fstatus && c.status !== fstatus) return false;
    return true;
  });
}

function chgRowsHTML(list) {
  if (!list.length) {
    return '<tr><td colspan="7" style="text-align:center;color:#98a2b3;padding:36px 0">暂无符合条件的挑战赛页面配置</td></tr>';
  }
  return list.map(function (c) {
    const skus = (c.page && c.page.skus || []).filter(function (s) { return !!s.skuId; });
    const skuHTML = skus.length
      ? '<div class="chg-sku-list">' + skus.map(function (s, i) {
          const skuObj = CHALLENGE_SKU_POOL.find(function (x) { return x.id === String(s.skuId); });
          const rule = skuObj && skuObj.challengeRuleId ? chgRuleById(skuObj.challengeRuleId) : null;
          return '<div style="display:flex;flex-direction:column;gap:2px">' +
            '<span class="chg-sku-tag" title="' + esc(chgSkuLabel(s.skuId)) + '">' + (i + 1) + '. ' + esc(chgSkuLabel(s.skuId)) + '</span>' +
            (rule ? '<span style="font-size:11px;color:#0d6e6e">↳ 绑定规则 #' + rule.id + '：' + esc(rule.name) + '</span>' : '<span style="font-size:11px;color:#d97706">↳ 未绑定挑战赛规则</span>') +
          '</div>';
        }).join('') + '</div>'
      : '<span class="chg-sku-tag empty">未配置SKU</span>';
    const layoutTag = '<span class="tag tag-blue">' + esc((c.page && c.page.skuLayout) || '竖排排列') + '</span>';
    const url = challengeUrl(c);
    const statusTag = c.status === 'on'
      ? '<span class="tag tag-green">已上架</span>'
      : '<span class="tag tag-gray">已下架</span>';
    const canToggle = chgCanToggle(c);
    const toggleTip = canToggle ? '' : ' title="请先完成「页面编辑」后再上架/下架"';
    const toggleBtn = c.status === 'on'
      ? '<button type="button" class="op-link danger" data-act="chg-toggle" data-id="' + c.id + '"' + (canToggle ? '' : ' disabled') + toggleTip + '>下架</button>'
      : '<button type="button" class="op-link success" data-act="chg-toggle" data-id="' + c.id + '"' + (canToggle ? '' : ' disabled') + toggleTip + '>上架</button>';
    return '<tr>' +
      '<td class="col-center"><b>' + c.id + '</b></td>' +
      '<td><div>' + esc(c.title) + '</div>' +
        (c.internalName ? '<div class="chg-title-sub">内部：' + esc(c.internalName) + '</div>' : '') + '</td>' +
      '<td>' + skuHTML + '</td>' +
      '<td class="col-center">' + layoutTag + '</td>' +
      '<td class="col-center">' + statusTag + '</td>' +
      '<td><a href="javascript:void(0)" class="chg-link-click" data-act="chg-copy" data-id="' + c.id + '" title="点击复制完整链接">' + esc(url) + '</a></td>' +
      '<td><div class="chg-ops">' +
        '<button type="button" class="op-link preview" data-act="chg-preview" data-id="' + c.id + '">预览</button>' +
        '<button type="button" class="op-link" data-act="chg-page" data-id="' + c.id + '">页面编辑</button>' +
        '<button type="button" class="op-link retain" data-act="chg-retain" data-id="' + c.id + '">挽留编辑</button>' +
        toggleBtn +
      '</div></td>' +
    '</tr>';
  }).join('');
}

function challengePageHTML() {
  const f = UI.challenge.filter;
  const all = chgFiltered();
  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(all.length / pageSize));
  if (UI.challenge.page > totalPages) UI.challenge.page = totalPages;
  const slice = all.slice((UI.challenge.page - 1) * pageSize, UI.challenge.page * pageSize);
  return '<div class="page">' +
    '<div class="branch-tip" style="margin:0 0 12px"><b>三层解耦流程：</b>' +
      '<span>① 先在 <a href="javascript:void(0)" data-jump-nav="challengeRuleConfig" style="color:#0f6b62;font-weight:600;text-decoration:underline">挑战赛规则配置</a> 配打卡规则 → ' +
      '② 在 <a href="javascript:void(0)" data-jump-nav="skuConfig" style="color:#0f6b62;font-weight:600;text-decoration:underline">SKU 配置</a> 关联规则 ID → ' +
      '③ 本页仅作为纯 H5 营销/支付载体引用挑战赛 SKU（全屏弹窗亦可直接复用同一 SKU）。</span>' +
    '</div>' +
    '<div class="query-card">' +
      '<div class="q-item"><label>标题ID</label><input type="text" class="inp" id="chg-f-id" placeholder="请输入标题ID" value="' + esc(f.id) + '" style="width:140px"></div>' +
      '<div class="q-item"><label>标题名称</label><input type="text" class="inp" id="chg-f-title" placeholder="请输入标题名称" value="' + esc(f.title) + '" style="width:180px"></div>' +
      '<div class="q-item"><label>页面状态</label><select class="sel" id="chg-f-status" style="width:130px">' +
        '<option value=""' + (f.status === '' ? ' selected' : '') + '>全部状态</option>' +
        '<option value="on"' + (f.status === 'on' ? ' selected' : '') + '>已上架</option>' +
        '<option value="off"' + (f.status === 'off' ? ' selected' : '') + '>已下架</option>' +
      '</select></div>' +
      '<div class="q-actions">' +
        '<button type="button" class="btn primary" data-act="chg-search">搜索</button>' +
        '<button type="button" class="btn" data-act="chg-reset">重置</button>' +
        '<button type="button" class="btn primary" data-act="chg-add" style="margin-left:8px">＋ 添加页面</button>' +
      '</div>' +
    '</div>' +
    '<div class="card">' +
      '<div class="card-head">' +
        '<div class="card-title"><span class="bar"></span>挑战赛页面配置列表 <span class="card-sub">共 ' + all.length + ' 条 · 纯 H5 支付载体，与打卡规则解耦，通过 SKU 关联规则与打卡页</span></div>' +
      '</div>' +
      '<div class="table-wrap"><table class="grid chg-table"><colgroup>' +
        '<col style="width:66px"><col style="width:175px"><col style="width:270px"><col style="width:92px">' +
        '<col style="width:76px"><col style="width:185px"><col style="width:175px">' +
      '</colgroup>' +
      '<thead><tr><th class="col-center">ID</th><th>标题</th><th>引用 SKU（及绑定规则）</th><th class="col-center">SKU排列</th><th class="col-center">状态</th><th>H5 链接</th><th>操作</th></tr></thead>' +
      '<tbody id="chgTbody">' + chgRowsHTML(slice) + '</tbody></table></div>' +
      '<div class="pagination">' +
        '<span>共 <b>' + all.length + '</b> 条 · 第 ' + UI.challenge.page + ' / ' + totalPages + ' 页</span>' +
        '<div style="display:flex;gap:6px">' +
          '<button type="button" class="btn sm" data-act="chg-prev"' + (UI.challenge.page <= 1 ? ' disabled' : '') + '>上一页</button>' +
          '<button type="button" class="btn sm" data-act="chg-next"' + (UI.challenge.page >= totalPages ? ' disabled' : '') + '>下一页</button>' +
        '</div>' +
      '</div>' +
    '</div>' +
  '</div>';
}

function bindChallengePage() {
  $$('[data-jump-nav]').forEach(function (a) {
    a.onclick = function () { navigate(a.dataset.jumpNav); };
  });
  const inputs = ['#chg-f-id', '#chg-f-title'];
  inputs.forEach(function (sel) {
    const el = $(sel);
    if (el) el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        UI.challenge.filter = {
          id: ($('#chg-f-id') || {}).value || '',
          title: ($('#chg-f-title') || {}).value || '',
          status: ($('#chg-f-status') || {}).value || ''
        };
        UI.challenge.page = 1;
        renderPage();
      }
    });
  });
}

/* =========================================================
   运营配置 · 挑战赛规则配置（与页面解耦，独立维护规则与激励）
   ========================================================= */
const CHG_RULE_UI = { filterName: '', filterPlatform: '', filterMode: '' };

function challengeRulePageHTML() {
  const rows = CHALLENGE_RULES.filter(function (r) {
    if (CHG_RULE_UI.filterName.trim() && r.name.indexOf(CHG_RULE_UI.filterName.trim()) < 0 && String(r.id).indexOf(CHG_RULE_UI.filterName.trim()) < 0) return false;
    if (CHG_RULE_UI.filterPlatform && (r.platforms || []).indexOf(CHG_RULE_UI.filterPlatform) < 0) return false;
    if (CHG_RULE_UI.filterMode && (r.checkInModes || []).indexOf(CHG_RULE_UI.filterMode) < 0) return false;
    return true;
  });
  const tbody = rows.length ? rows.map(function (r) {
    const platTags = (r.platforms && r.platforms.length ? r.platforms : CHG_RULE_PLATFORMS).map(function (p) {
      return '<span class="tag tag-gray" style="margin:0 4px 4px 0">' + esc(p) + '</span>';
    }).join('');
    const modeTags = (r.checkInModes || []).map(function (m) {
      const cls = m === '睡眠报告' ? 'tag-blue' : (m === '睡眠监测' ? 'tag-teal' : 'tag-orange');
      return '<span class="tag ' + cls + '" style="margin:0 4px 4px 0">' + esc(m) + '</span>';
    }).join('');
    const linkedSkus = chgSkusByRule(r.id);
    const skuHtml = linkedSkus.length
      ? '<div class="chg-sku-list">' + linkedSkus.map(function (s) {
          return '<span class="chg-sku-tag">' + esc(s.id + '_' + s.name) + '</span>';
        }).join('') + '</div>'
      : '<span class="chg-sku-tag empty">暂无关联 SKU</span>';
    return '<tr>' +
      '<td class="col-center"><b>#' + r.id + '</b></td>' +
      '<td><div style="font-weight:500;color:#1e293b">' + esc(r.name) + '</div>' +
        '<div class="chg-title-sub">' + ((r.startDate || r.endDate) ? (esc(r.startDate || '不限') + ' ~ ' + esc(r.endDate || '不限')) : '无时间限制') + '</div></td>' +
      '<td>' + platTags + '</td>' +
      '<td>' + modeTags + '</td>' +
      '<td><div class="chg-rule-txt">' + esc(chgRuleSummaryObj(r)) + '</div></td>' +
      '<td>' + skuHtml + '</td>' +
      '<td><div class="chg-ops">' +
        '<button type="button" class="op-link" data-rule-edit="' + r.id + '">规则编辑</button>' +
        '<button type="button" class="op-link danger" data-rule-del="' + r.id + '">删除</button>' +
      '</div></td>' +
    '</tr>';
  }).join('') : '<tr><td colspan="7" style="text-align:center;color:#98a2b3;padding:36px 0">暂无匹配的挑战赛规则</td></tr>';

  return '<div class="page" id="chgRulePage">' +
    '<div class="branch-tip" style="margin:0 0 12px"><b>第 1 步（规则独立）：</b>' +
      '<span>在此配置挑战赛生效平台、打卡方式、天数与时间窗（打卡页 H5 为固定页面，由后端读取规则动态下发；挑战成功页固定提供「领取会员（按所购 SKU 新建 0 元订单）」与「全额退款」二选一，无需后台配置激励）；配好后前往 <a href="javascript:void(0)" data-jump-nav="skuConfig" style="color:#0f6b62;font-weight:600;text-decoration:underline">SKU 配置</a> 关联规则 ID。</span>' +
    '</div>' +
    '<div class="query-card">' +
      '<div class="q-item"><label>规则ID/名称</label><input type="text" class="inp" id="rule-f-name" placeholder="请输入规则ID或名称" value="' + esc(CHG_RULE_UI.filterName) + '" style="width:190px"></div>' +
      '<div class="q-item"><label>平台</label><select class="sel" id="rule-f-platform" style="width:130px">' +
        '<option value="">全部平台</option>' +
        CHG_RULE_PLATFORMS.map(function (p) {
          return '<option value="' + esc(p) + '"' + (CHG_RULE_UI.filterPlatform === p ? ' selected' : '') + '>' + esc(p) + '</option>';
        }).join('') +
      '</select></div>' +
      '<div class="q-item"><label>打卡方式</label><select class="sel" id="rule-f-mode" style="width:140px">' +
        '<option value="">全部方式</option>' +
        CHG_CHECKIN_MODES.map(function (m) {
          return '<option value="' + esc(m) + '"' + (CHG_RULE_UI.filterMode === m ? ' selected' : '') + '>' + esc(m) + '</option>';
        }).join('') +
      '</select></div>' +
      '<div class="q-actions">' +
        '<button type="button" class="btn primary" id="ruleSearchBtn">搜索</button>' +
        '<button type="button" class="btn" id="ruleResetBtn">重置</button>' +
        '<button type="button" class="btn primary" id="ruleAddBtn">＋ 添加规则</button>' +
      '</div>' +
    '</div>' +
    '<div class="card">' +
      '<div class="card-head"><div class="card-title"><span class="bar"></span>挑战赛规则列表 <span class="card-sub">共 ' + rows.length + ' 条 · 规则与页面彻底解耦，固定打卡页 H5 由后端按规则动态填充任务与时长</span></div></div>' +
      '<div class="table-wrap"><table class="grid chg-table"><colgroup>' +
        '<col style="width:76px"><col style="width:205px"><col style="width:155px"><col style="width:110px"><col style="width:280px">' +
        '<col style="width:225px"><col style="width:125px">' +
      '</colgroup>' +
      '<thead><tr><th class="col-center">规则ID</th><th>规则名称</th><th>平台</th><th>打卡方式</th><th>打卡规则摘要</th><th>已关联 SKU</th><th>操作</th></tr></thead>' +
      '<tbody id="chgRuleTbody">' + tbody + '</tbody></table></div>' +
    '</div>' +
  '</div>';
}

function bindChallengeRulePage() {
  $$('[data-jump-nav]').forEach(function (a) {
    a.onclick = function () { navigate(a.dataset.jumpNav); };
  });
  const sBtn = $('#ruleSearchBtn');
  if (sBtn) sBtn.onclick = function () {
    CHG_RULE_UI.filterName = ($('#rule-f-name') || {}).value || '';
    CHG_RULE_UI.filterPlatform = ($('#rule-f-platform') || {}).value || '';
    CHG_RULE_UI.filterMode = ($('#rule-f-mode') || {}).value || '';
    renderPage();
  };
  const rBtn = $('#ruleResetBtn');
  if (rBtn) rBtn.onclick = function () {
    CHG_RULE_UI.filterName = '';
    CHG_RULE_UI.filterPlatform = '';
    CHG_RULE_UI.filterMode = '';
    renderPage();
  };
  const addBtn = $('#ruleAddBtn');
  if (addBtn) addBtn.onclick = function () { openIndependentRuleModal(null); };
  const tb = $('#chgRuleTbody');
  if (tb) tb.onclick = function (e) {
    const eb = e.target.closest('[data-rule-edit]');
    if (eb) { openIndependentRuleModal(Number(eb.dataset.ruleEdit)); return; }
    const db = e.target.closest('[data-rule-del]');
    if (db) {
      const rid = Number(db.dataset.ruleDel);
      const linked = chgSkusByRule(rid);
      if (linked.length) {
        toast('该规则已被 ' + linked.length + ' 个 SKU 关联，请先在「SKU 配置」解绑后再删除', 'error');
        return;
      }
      const idx = CHALLENGE_RULES.findIndex(function (x) { return x.id === rid; });
      if (idx >= 0) {
        CHALLENGE_RULES.splice(idx, 1);
        toast('已删除挑战赛规则 #' + rid);
        renderPage();
      }
    }
  };
}

function openIndependentRuleModal(ruleId) {
  const existing = ruleId ? chgRuleById(ruleId) : null;
  const st = existing ? {
    id: existing.id,
    name: existing.name,
    platforms: (existing.platforms && existing.platforms.length ? existing.platforms : CHG_RULE_PLATFORMS).slice(),
    checkInModes: (existing.checkInModes || []).slice(),
    continuous: existing.continuous,
    startDate: existing.startDate || '',
    endDate: existing.endDate || '',
    checkInStart: existing.checkInStart || '',
    checkInEnd: existing.checkInEnd || '',
    challengeDays: existing.challengeDays,
    checkInDays: existing.checkInDays,
    monitorMinutes: existing.monitorMinutes == null ? 360 : existing.monitorMinutes,
    audioMinutes: existing.audioMinutes == null ? 20 : existing.audioMinutes,
    ruleCopy: existing.ruleCopy || ''
  } : {
    id: null,
    name: '',
    platforms: CHG_RULE_PLATFORMS.slice(),
    checkInModes: ['睡眠报告'],
    continuous: '是',
    startDate: '',
    endDate: '',
    checkInStart: '',
    checkInEnd: '',
    challengeDays: 10,
    checkInDays: 5,
    monitorMinutes: 360,
    audioMinutes: 20,
    ruleCopy: ''
  };

  function redraw() {
    const hasMonitor = st.checkInModes.indexOf('睡眠监测') >= 0;
    const hasAudio = st.checkInModes.indexOf('听音频') >= 0;
    const bodyEl = $('#indRuleBody');
    if (!bodyEl) return;
    bodyEl.innerHTML = '<div class="form">' +
      '<div class="form-item" data-field="irName"><label class="label req">规则名称</label><div class="ctrl"><input type="text" class="inp" id="ir-name" value="' + esc(st.name) + '" placeholder="例如：21天好眠睡眠报告规则"></div></div>' +
      '<div class="form-item" data-field="irPlatforms"><label class="label req">平台</label><div class="ctrl">' +
        '<div class="cmp-check-wrap">' +
          CHG_RULE_PLATFORMS.map(function (p) {
            const chk = st.platforms.indexOf(p) >= 0;
            return '<label class="cmp-check-item"><input type="checkbox" data-ir-plat="' + esc(p) + '"' + (chk ? ' checked' : '') + '> ' + esc(p) + '</label>';
          }).join('') +
        '</div>' +
        '<div class="hint">可多选，至少勾选 1 个生效平台</div>' +
      '</div></div>' +
      '<div class="form-item" data-field="irModes"><label class="label req">打卡方式</label><div class="ctrl">' +
        '<div class="cmp-check-wrap">' +
          CHG_CHECKIN_MODES.map(function (m) {
            const chk = st.checkInModes.indexOf(m) >= 0;
            return '<label class="cmp-check-item"><input type="checkbox" data-ir-mode="' + esc(m) + '"' + (chk ? ' checked' : '') + '> ' + esc(m) + '</label>';
          }).join('') +
        '</div>' +
        '<div class="hint">本期仅开放「睡眠报告」，后续按需扩展其他打卡方式</div>' +
      '</div></div>' +
      (hasMonitor ? (
        '<div class="form-item" data-field="irMonitor"><label class="label req">监测时长要求</label><div class="ctrl"><div class="chg-inline">' +
          '<input type="number" class="inp" id="ir-monitor" value="' + st.monitorMinutes + '" min="1" style="width:120px">' +
          '<span class="chg-stepper-unit">分钟（勾选「睡眠监测」时必填）</span>' +
        '</div></div></div>'
      ) : '') +
      (hasAudio ? (
        '<div class="form-item" data-field="irAudio"><label class="label req">听音频时长</label><div class="ctrl"><div class="chg-inline">' +
          '<input type="number" class="inp" id="ir-audio" value="' + st.audioMinutes + '" min="1" style="width:120px">' +
          '<span class="chg-stepper-unit">分钟/天（勾选「听音频」时必填）</span>' +
        '</div></div></div>'
      ) : '') +
      '<div class="form-item" data-field="irCont"><label class="label req">是否连续</label><div class="ctrl"><div class="radio-group">' +
        '<label class="radio"><input type="radio" name="ir-cont" value="是"' + (st.continuous === '是' ? ' checked' : '') + '> 是（连续打卡）</label>' +
        '<label class="radio"><input type="radio" name="ir-cont" value="否"' + (st.continuous === '否' ? ' checked' : '') + '> 否（累计打卡）</label>' +
      '</div></div></div>' +
      '<div class="form-item"><label class="label">生效时间</label><div class="ctrl"><div class="chg-inline">' +
        '<input type="date" class="inp" id="ir-start" value="' + esc(st.startDate) + '" style="width:165px">' +
        '<span>至</span>' +
        '<input type="date" class="inp" id="ir-end" value="' + esc(st.endDate) + '" style="width:165px">' +
        '<span class="hint">选填，留空不限制</span>' +
      '</div></div></div>' +
      '<div class="form-item" data-field="irCheckTime"><label class="label">打卡时间</label><div class="ctrl"><div class="chg-inline">' +
        '<input type="time" class="inp" id="ir-tstart" value="' + esc(st.checkInStart) + '" style="width:130px">' +
        '<span>至</span>' +
        '<input type="time" class="inp" id="ir-tend" value="' + esc(st.checkInEnd) + '" style="width:130px">' +
        ((st.checkInStart || st.checkInEnd) ? '<button type="button" class="btn sm" id="ir-tclear">清空</button>' : '') +
        '<span class="hint">选填，默认为空代表全天生效（如 20:00 至 23:00）</span>' +
      '</div></div></div>' +
      '<div class="form-item" data-field="irDays"><label class="label req">挑战总天数</label><div class="ctrl"><div class="chg-inline">' +
        '<input type="number" class="inp" id="ir-cdays" value="' + st.challengeDays + '" min="1" style="width:120px">' +
        '<span class="chg-stepper-unit">天（挑战总窗口天数）</span>' +
      '</div></div></div>' +
      '<div class="form-item"><label class="label req">需打卡天数</label><div class="ctrl"><div class="chg-inline">' +
        '<input type="number" class="inp" id="ir-kdays" value="' + st.checkInDays + '" min="1" style="width:120px">' +
        '<span class="chg-stepper-unit">天 / 份（不得大于挑战总天数）</span>' +
      '</div></div></div>' +
      '<div class="form-item" data-field="irRuleCopy"><label class="label">活动规则文案</label><div class="ctrl">' +
        '<textarea id="ir-copy" rows="5" maxlength="1000" placeholder="请输入打卡页展示的活动规则文案（上限 1000 字）">' + esc(st.ruleCopy) + '</textarea>' +
        '<div class="counter" id="ir-copy-count">' + (st.ruleCopy || '').length + ' / 1000 字</div>' +
      '</div></div>' +
    '</div>';

    $('#ir-name').oninput = function () { st.name = this.value; UI.modal.dirty = true; };
    $$('[data-ir-plat]').forEach(function (chk) {
      chk.onchange = function () {
        const p = chk.dataset.irPlat;
        const pos = st.platforms.indexOf(p);
        if (chk.checked && pos < 0) st.platforms.push(p);
        if (!chk.checked && pos >= 0) st.platforms.splice(pos, 1);
        UI.modal.dirty = true;
      };
    });
    $$('[data-ir-mode]').forEach(function (chk) {
      chk.onchange = function () {
        const m = chk.dataset.irMode;
        const pos = st.checkInModes.indexOf(m);
        if (chk.checked && pos < 0) st.checkInModes.push(m);
        if (!chk.checked && pos >= 0) st.checkInModes.splice(pos, 1);
        UI.modal.dirty = true;
        redraw();
      };
    });
    if ($('#ir-monitor')) $('#ir-monitor').oninput = function () { st.monitorMinutes = Number(this.value) || 0; UI.modal.dirty = true; };
    if ($('#ir-audio')) $('#ir-audio').oninput = function () { st.audioMinutes = Number(this.value) || 0; UI.modal.dirty = true; };
    $$('input[name="ir-cont"]').forEach(function (r) { r.onchange = function () { if (r.checked) { st.continuous = r.value; UI.modal.dirty = true; } }; });
    $('#ir-start').onchange = function () { st.startDate = this.value; UI.modal.dirty = true; };
    $('#ir-end').onchange = function () { st.endDate = this.value; UI.modal.dirty = true; };
    $('#ir-tstart').onchange = function () { st.checkInStart = this.value; UI.modal.dirty = true; redraw(); };
    $('#ir-tend').onchange = function () { st.checkInEnd = this.value; UI.modal.dirty = true; redraw(); };
    if ($('#ir-tclear')) $('#ir-tclear').onclick = function () { st.checkInStart = ''; st.checkInEnd = ''; UI.modal.dirty = true; redraw(); };
    $('#ir-cdays').oninput = function () { st.challengeDays = Number(this.value) || 0; UI.modal.dirty = true; };
    $('#ir-kdays').oninput = function () { st.checkInDays = Number(this.value) || 0; UI.modal.dirty = true; };
    $('#ir-copy').oninput = function () {
      st.ruleCopy = this.value;
      const c = $('#ir-copy-count');
      if (c) c.textContent = st.ruleCopy.length + ' / 1000 字';
      UI.modal.dirty = true;
    };
    renderReviewNotes();
  }

  openModal({
    title: existing ? ('编辑挑战赛规则 · #' + existing.id) : '添加挑战赛规则',
    wide: true,
    ctx: { type: 'indRuleForm', id: st.id, dirty: false },
    body: '<div id="indRuleBody"></div>',
    footer: '<button type="button" class="btn" data-act="modal-close">取消</button><button type="button" class="btn primary" id="indRuleSave">保存规则</button>',
    onMount: function () {
      redraw();
      $('#indRuleSave').onclick = function () {
        if (!st.name.trim()) { toast('请输入规则名称', 'error'); return; }
        if (!st.platforms.length) { toast('请至少选择一个生效平台', 'error'); return; }
        if (!st.checkInModes.length) { toast('请至少选择一种打卡方式', 'error'); return; }
        if (st.checkInModes.indexOf('睡眠监测') >= 0 && !(st.monitorMinutes > 0)) { toast('请输入有效的监测时长要求', 'error'); return; }
        if (st.checkInModes.indexOf('听音频') >= 0 && !(st.audioMinutes > 0)) { toast('请输入有效的每日听音频时长', 'error'); return; }
        if (!(st.challengeDays >= 1 && st.checkInDays >= 1)) { toast('挑战天数与打卡天数须为正整数', 'error'); return; }
        if (st.checkInDays > st.challengeDays) { toast('需打卡天数不能大于挑战总天数', 'error'); return; }
        if ((st.checkInStart && !st.checkInEnd) || (!st.checkInStart && st.checkInEnd)) {
          toast('请同时填写打卡开始时间与结束时间，或都留空表示全天生效', 'error'); return;
        }
        if ((st.ruleCopy || '').length > 1000) { toast('活动规则文案不能超过 1000 字', 'error'); return; }
        if (existing) {
          Object.assign(existing, {
            name: st.name.trim(),
            platforms: st.platforms.slice(),
            checkInModes: st.checkInModes.slice(),
            continuous: st.continuous,
            startDate: st.startDate,
            endDate: st.endDate,
            checkInStart: st.checkInStart,
            checkInEnd: st.checkInEnd,
            challengeDays: st.challengeDays,
            checkInDays: st.checkInDays,
            monitorMinutes: st.checkInModes.indexOf('睡眠监测') >= 0 ? st.monitorMinutes : null,
            audioMinutes: st.checkInModes.indexOf('听音频') >= 0 ? st.audioMinutes : null,
            ruleCopy: (st.ruleCopy || '').trim()
          });
          toast('已保存规则 #' + existing.id);
        } else {
          const nid = chgRuleIdSeed++;
          CHALLENGE_RULES.unshift({
            id: nid,
            name: st.name.trim(),
            platforms: st.platforms.slice(),
            checkInModes: st.checkInModes.slice(),
            continuous: st.continuous,
            startDate: st.startDate,
            endDate: st.endDate,
            checkInStart: st.checkInStart,
            checkInEnd: st.checkInEnd,
            challengeDays: st.challengeDays,
            checkInDays: st.checkInDays,
            monitorMinutes: st.checkInModes.indexOf('睡眠监测') >= 0 ? st.monitorMinutes : null,
            audioMinutes: st.checkInModes.indexOf('听音频') >= 0 ? st.audioMinutes : null,
            ruleCopy: (st.ruleCopy || '').trim(),
            incentive: defaultIncentive()
          });
          toast('已新增挑战赛规则 #' + nid + '，请前往「SKU 配置」关联 SKU');
        }
        closeModal(true);
        renderPage();
      };
    }
  });
}

function openRuleIncentiveModal(ruleId) {
  const rule = chgRuleById(ruleId);
  if (!rule) return;
  const inc = JSON.parse(JSON.stringify(rule.incentive || defaultIncentive()));
  const linkedSkus = chgSkusByRule(rule.id);

  function needGift() {
    return inc.incentiveType === '赠送会员' || inc.incentiveType === '全额退款 + 赠送会员';
  }
  function redraw() {
    const el = $('#ruleIncBody');
    if (!el) return;
    const giftBlock = needGift() ? (
      '<div class="form-item" data-field="incGiftMap"><label class="label req">赠送会员SKU关联</label><div class="ctrl">' +
        (linkedSkus.length ? linkedSkus.map(function (s) {
          const cur = (inc.giftMap && inc.giftMap[s.id]) || '';
          return '<div class="chg-card-box" style="max-width:520px;margin-bottom:8px">' +
            '<div style="font-size:12.5px;font-weight:600;color:#26303d">关联 SKU：' + esc(s.label) + '</div>' +
            '<select class="sel" data-rinc-gift="' + esc(s.id) + '">' +
              '<option value="">请选择赠送的 SKU_ID（匹配 SKU 配置表）</option>' +
              CHALLENGE_GIFT_SKU_POOL.map(function (g) {
                return '<option value="' + esc(g.id) + '"' + (cur === g.id ? ' selected' : '') + '>' + esc(g.label) + '</option>';
              }).join('') +
            '</select>' +
          '</div>';
        }).join('') : '<div class="empty-tip">暂无 SKU 关联此规则，请先在「SKU 配置」里将挑战赛 SKU 关联到规则 #' + rule.id + '</div>') +
      '</div></div>'
    ) : '';

    el.innerHTML = '<div class="form">' +
      '<div class="form-item"><label class="label req">是否有激励</label><div class="ctrl"><div class="radio-group">' +
        ['全额退款', '赠送会员', '全额退款 + 赠送会员', '无激励'].map(function (t) {
          return '<label class="radio"><input type="radio" name="rinc-type" value="' + esc(t) + '"' + (inc.incentiveType === t ? ' checked' : '') + '> ' + esc(t) + '</label>';
        }).join('') +
      '</div></div></div>' +
      giftBlock +
    '</div>';

    $$('input[name="rinc-type"]').forEach(function (r) {
      r.onchange = function () { if (r.checked) { inc.incentiveType = r.value; UI.modal.dirty = true; redraw(); } };
    });
    $$('[data-rinc-gift]').forEach(function (sel) {
      sel.onchange = function () {
        if (!inc.giftMap) inc.giftMap = {};
        inc.giftMap[sel.dataset.rincGift] = sel.value;
        UI.modal.dirty = true;
      };
    });
  }

  openModal({
    title: '激励编辑 · 规则 #' + rule.id + '（' + rule.name + '）',
    wide: true,
    ctx: { type: 'ruleIncentive', id: rule.id, dirty: false },
    body: '<div id="ruleIncBody"></div>',
    footer: '<button type="button" class="btn" data-act="modal-close">取消</button><button type="button" class="btn primary" id="ruleIncSave">保存激励</button>',
    onMount: function () {
      redraw();
      $('#ruleIncSave').onclick = function () {
        if (needGift()) {
          if (!linkedSkus.length) { toast('请先在「SKU 配置」中为该规则关联至少一个 SKU', 'error'); return; }
          for (let i = 0; i < linkedSkus.length; i++) {
            if (!(inc.giftMap && inc.giftMap[linkedSkus[i].id])) {
              toast('请为 SKU ' + linkedSkus[i].id + ' 选择赠送的 SKU_ID', 'error');
              return;
            }
          }
        }
        rule.incentive = inc;
        toast('已保存规则 #' + rule.id + ' 的激励配置');
        closeModal(true);
        renderPage();
      };
    }
  });
}

/* =========================================================
   运营配置 · SKU 配置（挑战赛规则关联媒介）
   ========================================================= */
const SKU_UI = { filterKw: '', filterChg: '' };

function skuConfigPageHTML() {
  const rows = CHALLENGE_SKU_POOL.filter(function (s) {
    if (SKU_UI.filterKw.trim() && s.id.indexOf(SKU_UI.filterKw.trim()) < 0 && s.name.indexOf(SKU_UI.filterKw.trim()) < 0) return false;
    if (SKU_UI.filterChg === 'yes' && !s.isChallenge) return false;
    if (SKU_UI.filterChg === 'no' && s.isChallenge) return false;
    return true;
  });
  const tbody = rows.length ? rows.map(function (s) {
    const rule = s.isChallenge ? chgRuleById(s.challengeRuleId) : null;
    const ruleCell = s.isChallenge
      ? (rule
          ? '<div><span class="tag tag-teal">规则 #' + rule.id + ' · ' + esc(rule.name) + '</span><div class="chg-title-sub">' + esc(chgRuleSummaryObj(rule)) + '</div></div>'
          : '<span class="tag tag-orange">已标记挑战赛，未关联规则ID</span>')
      : '<span style="color:#94a3b8">—</span>';
    return '<tr>' +
      '<td class="col-center"><b>' + esc(s.id) + '</b></td>' +
      '<td><div style="font-weight:500;color:#1e293b">' + esc(s.name) + '</div><div class="chg-title-sub">' + esc(s.label) + '</div></td>' +
      '<td class="col-center">¥' + s.price + '</td>' +
      '<td class="col-center">' + (s.isChallenge ? '<span class="tag tag-green">是</span>' : '<span class="tag tag-gray">否</span>') + '</td>' +
      '<td>' + ruleCell + '</td>' +
      '<td>' + esc(s.scene || '—') + '</td>' +
      '<td><div class="chg-ops"><button type="button" class="op-link" data-sku-edit="' + esc(s.id) + '">编辑关联</button></div></td>' +
    '</tr>';
  }).join('') : '<tr><td colspan="7" style="text-align:center;color:#98a2b3;padding:36px 0">暂无匹配的 SKU</td></tr>';

  return '<div class="page" id="skuConfigPage">' +
    '<div class="branch-tip" style="margin:0 0 12px"><b>第 2 步（SKU 做媒介）：</b>' +
      '<span>原「是否是挑战赛」不再写死 21天/36天，改为<b>下拉关联「挑战赛规则 ID」</b>；无论用户在全屏弹窗还是 <a href="javascript:void(0)" data-jump-nav="challengeConfig" style="color:#0f6b62;font-weight:600;text-decoration:underline">挑战赛页面配置</a> 购买该 SKU，支付后均自动进入对应规则与打卡页。</span>' +
    '</div>' +
    '<div class="query-card">' +
      '<div class="q-item"><label>SKU ID/名称</label><input type="text" class="inp" id="sku-f-kw" placeholder="请输入SKU ID或名称" value="' + esc(SKU_UI.filterKw) + '" style="width:190px"></div>' +
      '<div class="q-item"><label>是否是挑战赛</label><select class="sel" id="sku-f-chg" style="width:130px">' +
        '<option value=""' + (SKU_UI.filterChg === '' ? ' selected' : '') + '>全部</option>' +
        '<option value="yes"' + (SKU_UI.filterChg === 'yes' ? ' selected' : '') + '>是</option>' +
        '<option value="no"' + (SKU_UI.filterChg === 'no' ? ' selected' : '') + '>否</option>' +
      '</select></div>' +
      '<div class="q-actions">' +
        '<button type="button" class="btn primary" id="skuSearchBtn">搜索</button>' +
        '<button type="button" class="btn" id="skuResetBtn">重置</button>' +
        '<button type="button" class="btn primary" id="skuAddBtn">＋ 添加 SKU</button>' +
      '</div>' +
    '</div>' +
    '<div class="card">' +
      '<div class="card-head"><div class="card-title"><span class="bar"></span>SKU 配置列表 <span class="card-sub">共 ' + rows.length + ' 条 · 挑战赛 SKU 通过关联规则 ID 统一驱动打卡判定</span></div></div>' +
      '<div class="table-wrap"><table class="grid chg-table"><colgroup>' +
        '<col style="width:82px"><col style="width:210px"><col style="width:78px"><col style="width:104px">' +
        '<col style="width:320px"><col style="width:155px"><col style="width:92px">' +
      '</colgroup>' +
      '<thead><tr><th class="col-center">SKU ID</th><th>SKU 名称</th><th class="col-center">价格</th><th class="col-center">是否是挑战赛</th><th>关联挑战赛规则 ID</th><th>适用投放入口</th><th>操作</th></tr></thead>' +
      '<tbody id="skuTbody">' + tbody + '</tbody></table></div>' +
    '</div>' +
  '</div>';
}

function bindSkuConfigPage() {
  $$('[data-jump-nav]').forEach(function (a) {
    a.onclick = function () { navigate(a.dataset.jumpNav); };
  });
  $('#skuSearchBtn').onclick = function () {
    SKU_UI.filterKw = ($('#sku-f-kw') || {}).value || '';
    SKU_UI.filterChg = ($('#sku-f-chg') || {}).value || '';
    renderPage();
  };
  $('#skuResetBtn').onclick = function () {
    SKU_UI.filterKw = '';
    SKU_UI.filterChg = '';
    renderPage();
  };
  $('#skuAddBtn').onclick = function () { openSkuEditModal(null); };
  $('#skuTbody').onclick = function (e) {
    const eb = e.target.closest('[data-sku-edit]');
    if (eb) openSkuEditModal(eb.dataset.skuEdit);
  };
}

function openSkuEditModal(skuId) {
  const existing = skuId ? CHALLENGE_SKU_POOL.find(function (x) { return x.id === String(skuId); }) : null;
  const st = existing ? {
    id: existing.id,
    name: existing.name,
    price: existing.price,
    isChallenge: !!existing.isChallenge,
    challengeRuleId: existing.challengeRuleId || '',
    scene: existing.scene || ''
  } : {
    id: String(5201 + CHALLENGE_SKU_POOL.length),
    name: '',
    price: 98,
    isChallenge: true,
    challengeRuleId: CHALLENGE_RULES[0] ? CHALLENGE_RULES[0].id : '',
    scene: '挑战赛H5 / 全屏弹窗'
  };

  function redraw() {
    const el = $('#skuModalBody');
    if (!el) return;
    el.innerHTML = '<div class="form">' +
      '<div class="form-item"><label class="label req">SKU ID</label><div class="ctrl"><input type="text" class="inp" id="sk-id" value="' + esc(st.id) + '"' + (existing ? ' disabled' : '') + '></div></div>' +
      '<div class="form-item"><label class="label req">SKU 名称</label><div class="ctrl"><input type="text" class="inp" id="sk-name" value="' + esc(st.name) + '" placeholder="例如：12个月超级会员挑战赛"></div></div>' +
      '<div class="form-item"><label class="label req">售价（元）</label><div class="ctrl"><input type="number" class="inp" id="sk-price" value="' + st.price + '" min="0" style="width:140px"></div></div>' +
      '<div class="form-item" data-field="skuIsChg"><label class="label req">是否是挑战赛</label><div class="ctrl"><div class="radio-group">' +
        '<label class="radio"><input type="radio" name="sk-chg" value="yes"' + (st.isChallenge ? ' checked' : '') + '> 是</label>' +
        '<label class="radio"><input type="radio" name="sk-chg" value="no"' + (!st.isChallenge ? ' checked' : '') + '> 否</label>' +
      '</div></div></div>' +
      (st.isChallenge ? (
        '<div class="form-item" data-field="skuRule"><label class="label req">关联挑战赛规则ID</label><div class="ctrl">' +
          '<select class="sel" id="sk-rule">' +
            '<option value="">请选择挑战赛规则（取自「挑战赛规则配置」）</option>' +
            CHALLENGE_RULES.map(function (r) {
              return '<option value="' + r.id + '"' + (String(st.challengeRuleId) === String(r.id) ? ' selected' : '') + '>#' + r.id + ' · ' + esc(r.name) + '（' + esc((r.checkInModes || []).join('+')) + ' / ' + r.challengeDays + '天打卡' + r.checkInDays + '天）</option>';
            }).join('') +
          '</select>' +
          '<div class="hint">替代原写死的 21天/36天 选项；任意入口购买该 SKU 均按此规则判定打卡与发奖</div>' +
        '</div></div>'
      ) : '') +
      '<div class="form-item"><label class="label">适用投放入口</label><div class="ctrl"><input type="text" class="inp" id="sk-scene" value="' + esc(st.scene) + '" placeholder="如：挑战赛H5 / 全屏弹窗"></div></div>' +
    '</div>';

    if ($('#sk-id')) $('#sk-id').oninput = function () { st.id = this.value.trim(); UI.modal.dirty = true; };
    $('#sk-name').oninput = function () { st.name = this.value; UI.modal.dirty = true; };
    $('#sk-price').oninput = function () { st.price = Number(this.value) || 0; UI.modal.dirty = true; };
    $$('input[name="sk-chg"]').forEach(function (r) {
      r.onchange = function () {
        if (r.checked) {
          st.isChallenge = r.value === 'yes';
          if (!st.isChallenge) st.challengeRuleId = '';
          UI.modal.dirty = true;
          redraw();
        }
      };
    });
    if ($('#sk-rule')) $('#sk-rule').onchange = function () { st.challengeRuleId = this.value ? Number(this.value) : ''; UI.modal.dirty = true; };
    $('#sk-scene').oninput = function () { st.scene = this.value; UI.modal.dirty = true; };
    renderReviewNotes();
  }

  openModal({
    title: existing ? ('编辑 SKU · ' + existing.id) : '添加 SKU',
    wide: false,
    ctx: { type: 'skuForm', id: st.id, dirty: false },
    body: '<div id="skuModalBody"></div>',
    footer: '<button type="button" class="btn" data-act="modal-close">取消</button><button type="button" class="btn primary" id="skuSaveBtn">保存</button>',
    onMount: function () {
      redraw();
      $('#skuSaveBtn').onclick = function () {
        if (!st.id.trim() || !st.name.trim()) { toast('请填写 SKU ID 与名称', 'error'); return; }
        if (st.isChallenge && !st.challengeRuleId) { toast('挑战赛 SKU 必须关联一个挑战赛规则 ID', 'error'); return; }
        const label = st.id.trim() + '_' + st.name.trim() + '_' + st.price;
        if (existing) {
          existing.name = st.name.trim();
          existing.price = st.price;
          existing.label = label;
          existing.isChallenge = st.isChallenge;
          existing.challengeRuleId = st.isChallenge ? Number(st.challengeRuleId) : null;
          existing.scene = st.scene.trim();
          toast('已保存 SKU ' + existing.id + ' 的规则关联');
        } else {
          if (CHALLENGE_SKU_POOL.some(function (x) { return x.id === st.id.trim(); })) {
            toast('SKU ID 已存在', 'error'); return;
          }
          CHALLENGE_SKU_POOL.unshift({
            id: st.id.trim(),
            name: st.name.trim(),
            price: st.price,
            label: label,
            isChallenge: st.isChallenge,
            challengeRuleId: st.isChallenge ? Number(st.challengeRuleId) : null,
            scene: st.scene.trim()
          });
          toast('已新增 SKU ' + st.id.trim());
        }
        closeModal(true);
        renderPage();
      };
    }
  });
}

/* ---------- 通用图片上传格子辅助 ---------- */
function chgUploadTileHTML(src, opts) {
  const o = opts || {};
  const cls = 'chg-upload-tile' + (o.sm ? ' sm' : '') + (src ? ' filled' : '');
  const attrs = o.attrs || '';
  if (src) {
    return '<div class="' + cls + '" ' + attrs + '>' +
      '<img src="' + esc(src) + '" alt="">' +
      '<span class="check-badge"></span>' +
      '<div class="tile-mask">' +
        '<button type="button" class="tile-btn" data-chg-pick="1">更换</button>' +
        '<button type="button" class="tile-btn del" data-chg-clear="1">删除</button>' +
      '</div>' +
    '</div>';
  }
  return '<div class="' + cls + '" data-chg-pick="1" ' + attrs + '>' +
    '<span class="plus">＋</span>' +
    (o.label ? '<span class="utxt">' + esc(o.label) + '</span>' : '') +
  '</div>';
}

function pickLocalImage(cb) {
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = 'image/*';
  inp.onchange = function () {
    const file = inp.files && inp.files[0];
    if (!file) return;
    readImageFile(file, 5).then(function (res) {
      cb(res.src);
    }).catch(function (err) {
      toast(String(err), 'error');
    });
  };
  inp.click();
}

function chgSkuSelectHTML(val, extraAttrs) {
  const list = CHALLENGE_SKU_POOL.filter(function (s) { return s.isChallenge; });
  return '<select class="sel" ' + (extraAttrs || '') + '>' +
    '<option value="">请选择已关联规则的挑战赛 SKU_ID</option>' +
    list.map(function (s) {
      const rule = chgRuleById(s.challengeRuleId);
      const tag = rule ? (' [规则#' + rule.id + ' ' + rule.name + ']') : ' [未绑定规则]';
      return '<option value="' + esc(s.id) + '"' + (String(val) === s.id ? ' selected' : '') + '>' + esc(s.label + tag) + '</option>';
    }).join('') +
  '</select>';
}

/* ---------- 1. 添加配置 / 规则编辑弹窗 ---------- */
function openChallengeRuleModal(id) {
  const existing = id ? CHALLENGES.find(function (c) { return c.id === id; }) : null;
  const locked = !!(existing && existing.status === 'on');
  const state = existing ? {
    id: existing.id,
    title: existing.title,
    internalName: existing.internalName || '',
    checkInType: existing.checkInType,
    continuous: existing.continuous,
    startDate: existing.startDate || '',
    endDate: existing.endDate || '',
    challengeDays: existing.challengeDays,
    checkInDays: existing.checkInDays,
    durationReq: existing.durationReq == null ? 360 : existing.durationReq,
    coverImg: existing.coverImg || ''
  } : {
    id: null,
    title: '',
    internalName: '',
    checkInType: '睡眠报告',
    continuous: '是',
    startDate: '',
    endDate: '',
    challengeDays: 10,
    checkInDays: 5,
    durationReq: 360,
    coverImg: ''
  };

  function rulePreviewText() {
    const days = Number(state.challengeDays) || 0;
    const ck = Number(state.checkInDays) || 0;
    const cont = state.continuous === '是' ? '连续' : '累计';
    if (state.checkInType === '睡眠报告') {
      return '规则说明：在 ' + days + ' 天内' + cont + '打卡 ' + ck + ' 天（产出 ' + ck + ' 份睡眠报告）即可完成挑战。';
    }
    return '规则说明：在 ' + days + ' 天内' + cont + '完成 ' + ck + ' 天睡眠监测打卡（单次时长 ≥ ' + (Number(state.durationReq) || 0) + ' 分钟）即可完成挑战。';
  }

  function renderBody() {
    const isReport = state.checkInType === '睡眠报告';
    const isMonitor = state.checkInType === '睡眠监测';
    const banner = locked ? '<div class="chg-readonly-banner">当前挑战赛处于「已上架」状态，仅支持查看，不可保存。如需修改请先在列表点击「下架」。</div>' : '';
    return banner + '<div class="form' + (locked ? ' chg-readonly-scope' : '') + '" id="chgRuleForm">' +
      '<div class="form-item" data-field="chgTitle"><label class="label req">挑战赛标题</label><div class="ctrl">' +
        '<input class="inp" id="chg-r-title" placeholder="请输入挑战赛标题" value="' + esc(state.title) + '">' +
        '<div class="err-msg" id="err-chgTitle"></div>' +
      '</div></div>' +
      '<div class="form-item"><label class="label">挑战赛内部名称</label><div class="ctrl">' +
        '<input class="inp" id="chg-r-internal" placeholder="选填，仅后台内部区分使用" value="' + esc(state.internalName) + '">' +
      '</div></div>' +
      '<div class="form-item" data-field="chgType"><label class="label req">打卡方式</label><div class="ctrl">' +
        '<div class="radio-group">' +
          '<label class="radio"><input type="radio" name="chg-r-type" value="睡眠报告"' + (isReport ? ' checked' : '') + '> 睡眠报告</label>' +
          '<label class="radio"><input type="radio" name="chg-r-type" value="睡眠监测"' + (!isReport ? ' checked' : '') + '> 睡眠监测</label>' +
        '</div>' +
      '</div></div>' +
      '<div class="form-item"><label class="label req">是否连续</label><div class="ctrl">' +
        '<div class="radio-group">' +
          '<label class="radio"><input type="radio" name="chg-r-cont" value="是"' + (state.continuous === '是' ? ' checked' : '') + '> 是</label>' +
          '<label class="radio"><input type="radio" name="chg-r-cont" value="否"' + (state.continuous === '否' ? ' checked' : '') + '> 否</label>' +
        '</div>' +
      '</div></div>' +
      '<div class="form-item"><label class="label">开始时间</label><div class="ctrl">' +
        '<div class="chg-inline"><input class="inp" type="date" id="chg-r-start" value="' + esc(state.startDate) + '" style="width:200px">' +
        '<span class="hint">选填，留空表示不限开始时间</span></div>' +
      '</div></div>' +
      '<div class="form-item" data-field="chgDate"><label class="label">结束时间</label><div class="ctrl">' +
        '<div class="chg-inline"><input class="inp" type="date" id="chg-r-end" value="' + esc(state.endDate) + '" style="width:200px">' +
        '<span class="hint">选填，留空表示不限结束时间</span></div>' +
        '<div class="err-msg" id="err-chgDate"></div>' +
      '</div></div>' +
      '<div class="form-item" data-field="chgDays"><label class="label req">挑战天数</label><div class="ctrl">' +
        '<div class="chg-inline"><div class="chg-stepper">' +
          '<button type="button" data-step="chg-r-days" data-delta="-1">−</button>' +
          '<input type="number" min="1" id="chg-r-days" value="' + esc(state.challengeDays) + '">' +
          '<button type="button" data-step="chg-r-days" data-delta="1">＋</button>' +
        '</div><span class="chg-stepper-unit">天（挑战总天数）</span></div>' +
        '<div class="err-msg" id="err-chgDays"></div>' +
      '</div></div>' +
      '<div class="form-item" data-field="chgCheckDays"><label class="label req">打卡天数</label><div class="ctrl">' +
        '<div class="chg-inline"><div class="chg-stepper">' +
          '<button type="button" data-step="chg-r-ckdays" data-delta="-1">−</button>' +
          '<input type="number" min="1" id="chg-r-ckdays" value="' + esc(state.checkInDays) + '">' +
          '<button type="button" data-step="chg-r-ckdays" data-delta="1">＋</button>' +
        '</div><span class="chg-stepper-unit" id="chg-ck-hint">' + (isReport ? '份（睡眠报告模式下代表需产出的睡眠报告份数）' : '天（需完成打卡的天数）') + '</span></div>' +
        '<div class="chg-rule-preview" id="chgRulePreview">' + esc(rulePreviewText()) + '</div>' +
        '<div class="err-msg" id="err-chgCheckDays"></div>' +
      '</div></div>' +
      '<div class="form-item" id="chgDurationRow" data-field="chgDuration" style="' + (isMonitor ? '' : 'display:none') + '"><label class="label req">时长要求</label><div class="ctrl">' +
        '<div class="chg-inline"><div class="chg-stepper">' +
          '<button type="button" data-step="chg-r-dur" data-delta="-10">−</button>' +
          '<input type="number" min="1" step="1" id="chg-r-dur" value="' + esc(state.durationReq) + '">' +
          '<button type="button" data-step="chg-r-dur" data-delta="10">＋</button>' +
        '</div><span class="chg-stepper-unit">分钟（仅打卡方式为「睡眠监测」时必填）</span></div>' +
        '<div class="err-msg" id="err-chgDuration"></div>' +
      '</div></div>' +
      '<div class="form-item" data-field="chgCover"><label class="label req">列表封面图</label><div class="ctrl">' +
        '<div class="chg-upload-grid" id="chgCoverWrap">' + chgUploadTileHTML(state.coverImg, { label: '上传封面图' }) + '</div>' +
        '<div style="margin-top:6px"><button type="button" class="mini-link" id="chgCoverDemo">填充示例封面图</button></div>' +
        '<div class="err-msg" id="err-chgCover"></div>' +
      '</div></div>' +
    '</div>';
  }

  openModal({
    title: existing ? ('规则编辑 · ID ' + existing.id + (locked ? '（已上架 · 仅查看）' : '')) : '添加配置（新增挑战赛）',
    wide: false,
    ctx: { type: 'challengeRule', id: state.id, dirty: false },
    body: renderBody(),
    footer: '<button type="button" class="btn" data-act="modal-close">' + (locked ? '关闭' : '取消') + '</button>' +
      '<button type="button" class="btn primary" id="chgRuleSave"' + (locked ? ' disabled title="已上架状态不可保存"' : '') + '>保存</button>',
    onMount: function () {
      if (locked) return;
      const form = $('#chgRuleForm');
      function syncPreview() {
        state.title = $('#chg-r-title').value;
        state.internalName = $('#chg-r-internal').value;
        state.checkInType = ($('#chgRuleForm input[name="chg-r-type"]:checked') || {}).value || '睡眠报告';
        state.continuous = ($('#chgRuleForm input[name="chg-r-cont"]:checked') || {}).value || '是';
        state.startDate = $('#chg-r-start').value;
        state.endDate = $('#chg-r-end').value;
        state.challengeDays = $('#chg-r-days').value;
        state.checkInDays = $('#chg-r-ckdays').value;
        state.durationReq = $('#chg-r-dur').value;
        const isReport = state.checkInType === '睡眠报告';
        const isMonitor = state.checkInType === '睡眠监测';
        $('#chgDurationRow').style.display = isMonitor ? '' : 'none';
        $('#chg-ck-hint').textContent = isReport ? '份（睡眠报告模式下代表需产出的睡眠报告份数）' : '天（需完成打卡的天数）';
        $('#chgRulePreview').textContent = rulePreviewText();
        scheduleReviewLinks();
      }
      function refreshCover() {
        $('#chgCoverWrap').innerHTML = chgUploadTileHTML(state.coverImg, { label: '上传封面图' });
      }
      form.addEventListener('input', function () { UI.modal.dirty = true; syncPreview(); });
      form.addEventListener('change', function () { UI.modal.dirty = true; syncPreview(); });
      form.addEventListener('click', function (e) {
        const stepBtn = e.target.closest('[data-step]');
        if (stepBtn) {
          const inp = $('#' + stepBtn.dataset.step);
          if (inp) {
            const next = Math.max(1, (Number(inp.value) || 0) + Number(stepBtn.dataset.delta));
            inp.value = next;
            UI.modal.dirty = true;
            syncPreview();
          }
          return;
        }
        if (e.target.closest('#chgCoverDemo')) {
          state.coverImg = chgMockImg(state.title || '新挑战赛', '打卡达标全额返', '#0f9f9f', '#2563eb', 320, 160);
          UI.modal.dirty = true;
          refreshCover();
          return;
        }
        if (e.target.closest('#chgCoverWrap [data-chg-clear]')) {
          state.coverImg = '';
          UI.modal.dirty = true;
          refreshCover();
          return;
        }
        if (e.target.closest('#chgCoverWrap [data-chg-pick]')) {
          pickLocalImage(function (src) {
            state.coverImg = src;
            UI.modal.dirty = true;
            refreshCover();
          });
        }
      });
      $('#chgRuleSave').addEventListener('click', function () {
        syncPreview();
        ['chgTitle', 'chgDate', 'chgDays', 'chgCheckDays', 'chgDuration', 'chgCover'].forEach(function (k) {
          const el = $('#err-' + k); if (el) el.textContent = '';
        });
        let ok = true;
        const title = state.title.trim();
        if (!title) { $('#err-chgTitle').textContent = '请输入挑战赛标题'; ok = false; }
        if (state.startDate && state.endDate && state.endDate < state.startDate) {
          $('#err-chgDate').textContent = '结束时间不能早于开始时间'; ok = false;
        }
        const days = Number(state.challengeDays);
        const ckDays = Number(state.checkInDays);
        if (!Number.isInteger(days) || days < 1) { $('#err-chgDays').textContent = '请输入大于 0 的整数'; ok = false; }
        if (!Number.isInteger(ckDays) || ckDays < 1) { $('#err-chgCheckDays').textContent = '请输入大于 0 的整数'; ok = false; }
        else if (days >= 1 && ckDays > days) { $('#err-chgCheckDays').textContent = '打卡天数不能大于挑战总天数'; ok = false; }
        const dur = Number(state.durationReq);
        if (state.checkInType === '睡眠监测' && (!dur || dur <= 0)) {
          $('#err-chgDuration').textContent = '请输入大于 0 的时长要求'; ok = false;
        }
        if (!state.coverImg) { $('#err-chgCover').textContent = '请上传列表封面图'; ok = false; }
        if (!ok) return;

        if (existing) {
          existing.title = title;
          existing.internalName = state.internalName.trim();
          existing.checkInType = state.checkInType;
          existing.continuous = state.continuous;
          existing.startDate = state.startDate;
          existing.endDate = state.endDate;
          existing.challengeDays = days;
          existing.checkInDays = ckDays;
          existing.durationReq = state.checkInType === '睡眠监测' ? dur : null;
          existing.coverImg = state.coverImg;
          closeModal();
          renderPage();
          toast('已保存规则配置（ID ' + existing.id + '）');
        } else {
          const newId = chgIdSeed++;
          const code = genChallengeCode();
          CHALLENGES.unshift({
            id: newId,
            code: code,
            title: title,
            internalName: state.internalName.trim(),
            checkInType: state.checkInType,
            continuous: state.continuous,
            startDate: state.startDate,
            endDate: state.endDate,
            challengeDays: days,
            checkInDays: ckDays,
            durationReq: state.checkInType === '睡眠监测' ? dur : null,
            coverImg: state.coverImg,
            status: 'off',
            page: {
              ruleImg: '',
              heroImg: '',
              skus: [{ skuId: '', img: '' }],
              detailImgs: [],
              buyButtons: [{ skuId: '', img: '' }],
              buttonBgColor: '#0F9F9F'
            },
            retain: { cancel: defaultRetainSide(), close: defaultRetainSide() },
            incentive: defaultIncentive()
          });
          closeModal();
          UI.challenge.page = 1;
          renderPage();
          toast('新增成功（ID ' + newId + '），已自动生成 H5 链接');
        }
      });
    }
  });
}

/* ---------- 2. 添加页面 / 页面编辑弹窗（完全一致） ---------- */
function openChallengePageModal(id) {
  const item = id != null ? CHALLENGES.find(function (c) { return c.id === id; }) : null;
  const isNew = !item;
  const locked = !isNew && item.status === 'on';
  const meta = {
    title: isNew ? '' : (item.title || ''),
    internalName: isNew ? '' : (item.internalName || '')
  };
  const p = isNew ? {} : JSON.parse(JSON.stringify(item.page || {}));
  if (!p.skus || !p.skus.length) p.skus = [{ skuId: '', img: '', selectedImg: '', unselectedImg: '' }];
  if (!p.skuTrigger) p.skuTrigger = '点击选择';
  if (!p.skuLayout) p.skuLayout = '竖排排列';
  if (!p.detailImgs) p.detailImgs = [];
  if (!p.buyButtons || !p.buyButtons.length) p.buyButtons = [{ skuId: '', img: '' }];
  if (!p.buttonBgColor) p.buttonBgColor = '#0F9F9F';

  function renderSkuCards(arr, kind) {
    const canDel = arr.length >= 2;
    const isSelectMode = kind === 'sku' && p.skuTrigger === '点击选择';
    return arr.map(function (s, idx) {
      const sortBtns = kind === 'sku' && arr.length >= 2
        ? '<div style="display:flex;gap:4px;margin-bottom:6px;align-items:center;justify-content:space-between">' +
            '<span style="font-size:12px;font-weight:600;color:#4a5563">排序 #' + (idx + 1) + '</span>' +
            '<div style="display:flex;gap:4px">' +
              '<button type="button" class="btn sm" data-pg-move="' + kind + '" data-idx="' + idx + '" data-dir="-1"' + (idx === 0 ? ' disabled' : '') + '>↑ 上移</button>' +
              '<button type="button" class="btn sm" data-pg-move="' + kind + '" data-idx="' + idx + '" data-dir="1"' + (idx === arr.length - 1 ? ' disabled' : '') + '>↓ 下移</button>' +
            '</div>' +
          '</div>'
        : '';
      const uploadHtml = isSelectMode
        ? chgUploadTileHTML(s.selectedImg || s.img || '', { label: '上传选中图', attrs: 'data-pg-img="sku" data-img-key="selectedImg" data-idx="' + idx + '"' }) +
          chgUploadTileHTML(s.unselectedImg || '', { label: '上传未选中图', attrs: 'data-pg-img="sku" data-img-key="unselectedImg" data-idx="' + idx + '"' })
        : chgUploadTileHTML(s.img || s.selectedImg || '', { label: kind === 'sku' ? '上传SKU图' : '上传按钮图', attrs: 'data-pg-img="' + kind + '" data-img-key="img" data-idx="' + idx + '"' });
      return '<div class="chg-card-row">' +
        '<div class="chg-card-box">' +
          sortBtns +
          chgSkuSelectHTML(s.skuId, 'data-pg-sku="' + kind + '" data-idx="' + idx + '"') +
          '<div class="chg-upload-grid">' + uploadHtml + '</div>' +
        '</div>' +
        (canDel ? '<button type="button" class="chg-del-round" title="删除" data-pg-del="' + kind + '" data-idx="' + idx + '">✕</button>' : '') +
      '</div>';
    }).join('');
  }

  function renderDetailGrid() {
    return p.detailImgs.map(function (src, idx) {
      return chgUploadTileHTML(src, { attrs: 'data-pg-detail="' + idx + '"' });
    }).join('') +
      '<div class="chg-upload-tile" data-pg-detail-add="1"><span class="plus">＋</span><span class="utxt">添加详情图</span></div>';
  }

  const pgBanner = locked ? '<div class="chg-readonly-banner">当前挑战赛页面处于「已上架」状态，仅支持查看，不可保存。如需修改请先在列表点击「下架」。</div>' : '';
  const body = pgBanner + '<div class="form' + (locked ? ' chg-readonly-scope' : '') + '" id="chgPageForm">' +
    '<div class="form-item" data-field="pgTitle"><label class="label req">页面标题</label><div class="ctrl">' +
      '<input type="text" class="inp" id="pgTitleInp" value="' + esc(meta.title) + '" placeholder="请输入挑战赛页面标题">' +
    '</div></div>' +
    '<div class="form-item" data-field="pgInternal"><label class="label">内部名称</label><div class="ctrl">' +
      '<input type="text" class="inp" id="pgInternalInp" value="' + esc(meta.internalName) + '" placeholder="选填，运营内部备注名称">' +
    '</div></div>' +
    '<div class="form-item" data-field="pgRule"><label class="label">活动规则</label><div class="ctrl">' +
      '<div class="chg-upload-grid" id="pgRuleWrap">' + chgUploadTileHTML(p.ruleImg, { label: '上传活动规则图' }) + '</div>' +
    '</div></div>' +
    '<div class="form-item" data-field="pgHero"><label class="label">头图</label><div class="ctrl">' +
      '<div class="chg-upload-grid" id="pgHeroWrap">' + chgUploadTileHTML(p.heroImg, { label: '上传头图' }) + '</div>' +
    '</div></div>' +
    '<div class="form-item" data-field="pgSkuTrigger"><label class="label">触发方式</label><div class="ctrl">' +
      '<div class="radio-group">' +
        '<label class="radio"><input type="radio" name="pg-sku-trigger" value="点击选择"' + (p.skuTrigger === '点击选择' ? ' checked' : '') + '> 点击选择</label>' +
        '<label class="radio"><input type="radio" name="pg-sku-trigger" value="点击支付"' + (p.skuTrigger === '点击支付' ? ' checked' : '') + '> 点击支付</label>' +
      '</div>' +
      '<div class="hint">「点击选择」时每个 SKU 需上传选中图与未选中图；「点击支付」时上传单张 SKU 图，前台点击直接拉起支付</div>' +
    '</div></div>' +
    '<div class="form-item" data-field="pgSkuLayout"><label class="label">SKU排列方式</label><div class="ctrl">' +
      '<div class="radio-group">' +
        '<label class="radio"><input type="radio" name="pg-sku-layout" value="竖排排列"' + (p.skuLayout === '竖排排列' ? ' checked' : '') + '> 竖排排列</label>' +
        '<label class="radio"><input type="radio" name="pg-sku-layout" value="横排排列"' + (p.skuLayout === '横排排列' ? ' checked' : '') + '> 横排排列</label>' +
      '</div>' +
    '</div></div>' +
    '<div class="form-item" data-field="pgSkus"><label class="label">SKU配置 + 图</label><div class="ctrl">' +
      '<div class="chg-card-list" id="pgSkuList">' + renderSkuCards(p.skus, 'sku') + '</div>' +
      '<div style="margin-top:8px"><button type="button" class="btn primary sm" data-pg-add="sku">＋ 添加SKU</button>' +
      '<span class="hint" style="margin-left:8px">默认展示 1 个，2 个及以上支持上下排序与删除；所选 SKU 须已在「SKU 配置」关联挑战赛规则</span></div>' +
    '</div></div>' +
    '<div class="form-item" data-field="pgDetails"><label class="label">页面详情</label><div class="ctrl">' +
      '<div class="chg-upload-grid" id="pgDetailWrap">' + renderDetailGrid() + '</div>' +
      '<div class="hint" style="margin-top:4px">支持上传多张详情图，前台按顺序纵向拼接展示</div>' +
    '</div></div>' +
    '<div class="form-item" data-field="pgButtons"><label class="label">报名按钮 + 图</label><div class="ctrl">' +
      '<div class="chg-card-list" id="pgBtnList">' + renderSkuCards(p.buyButtons, 'btn') + '</div>' +
      '<div style="margin-top:8px"><button type="button" class="btn primary sm" data-pg-add="btn">＋ 添加SKU</button>' +
      '<span class="hint" style="margin-left:8px">关联对应 SKU_ID，2 个及以上时卡片右侧可删除</span></div>' +
    '</div></div>' +
    '<div class="form-item" data-field="pgColor"><label class="label">按钮背景色</label><div class="ctrl">' +
      '<div class="chg-color-row">' +
        '<input type="color" class="chg-color-picker" id="pgColorPicker" value="' + esc(p.buttonBgColor) + '">' +
        '<input type="text" class="inp chg-color-hex" id="pgColorHex" value="' + esc(p.buttonBgColor) + '" placeholder="#0F9F9F" maxlength="7">' +
        '<span class="hint">可点选颜色或直接输入 HEX 色值匹配</span>' +
      '</div>' +
    '</div></div>' +
  '</div>';

  openModal({
    title: isNew ? '添加挑战赛页面' : ('页面编辑 · ' + item.title + '（ID ' + item.id + (locked ? ' · 已上架仅查看' : '') + '）'),
    wide: true,
    ctx: { type: 'challengePage', id: isNew ? null : item.id, dirty: false },
    body: body,
    footer: '<button type="button" class="btn" data-act="modal-close">' + (locked ? '关闭' : '取消') + '</button>' +
      '<button type="button" class="btn primary" id="chgPageSave"' + (locked ? ' disabled title="已上架状态不可保存"' : '') + '>保存</button>',
    onMount: function () {
      if (locked) return;
      const form = $('#chgPageForm');
      function refreshAll() {
        $('#pgRuleWrap').innerHTML = chgUploadTileHTML(p.ruleImg, { label: '上传活动规则图' });
        $('#pgHeroWrap').innerHTML = chgUploadTileHTML(p.heroImg, { label: '上传头图' });
        $('#pgSkuList').innerHTML = renderSkuCards(p.skus, 'sku');
        $('#pgDetailWrap').innerHTML = renderDetailGrid();
        $('#pgBtnList').innerHTML = renderSkuCards(p.buyButtons, 'btn');
      }
      form.addEventListener('change', function (e) {
        if (e.target.name === 'pg-sku-trigger') {
          p.skuTrigger = e.target.value;
          UI.modal.dirty = true;
          refreshAll();
          return;
        }
        if (e.target.name === 'pg-sku-layout') {
          p.skuLayout = e.target.value;
          UI.modal.dirty = true;
          return;
        }
        const sel = e.target.closest('[data-pg-sku]');
        if (sel) {
          const arr = sel.dataset.pgSku === 'sku' ? p.skus : p.buyButtons;
          arr[Number(sel.dataset.idx)].skuId = sel.value;
          UI.modal.dirty = true;
          return;
        }
        if (e.target.id === 'pgColorPicker') {
          p.buttonBgColor = e.target.value.toUpperCase();
          $('#pgColorHex').value = p.buttonBgColor;
          UI.modal.dirty = true;
        }
      });
      $('#pgColorHex').addEventListener('input', function () {
        const v = this.value.trim();
        UI.modal.dirty = true;
        if (/^#[0-9a-fA-F]{6}$/.test(v)) {
          p.buttonBgColor = v.toUpperCase();
          $('#pgColorPicker').value = p.buttonBgColor;
        }
      });
      form.addEventListener('click', function (e) {
        const moveBtn = e.target.closest('[data-pg-move]');
        if (moveBtn) {
          const arr = moveBtn.dataset.pgMove === 'sku' ? p.skus : p.buyButtons;
          const idx = Number(moveBtn.dataset.idx);
          const dir = Number(moveBtn.dataset.dir);
          const next = idx + dir;
          if (next >= 0 && next < arr.length) {
            const tmp = arr[idx];
            arr[idx] = arr[next];
            arr[next] = tmp;
            UI.modal.dirty = true;
            refreshAll();
          }
          return;
        }
        const addBtn = e.target.closest('[data-pg-add]');
        if (addBtn) {
          const arr = addBtn.dataset.pgAdd === 'sku' ? p.skus : p.buyButtons;
          arr.push(addBtn.dataset.pgAdd === 'sku' ? { skuId: '', img: '', selectedImg: '', unselectedImg: '' } : { skuId: '', img: '' });
          UI.modal.dirty = true;
          refreshAll();
          return;
        }
        const delBtn = e.target.closest('[data-pg-del]');
        if (delBtn) {
          const arr = delBtn.dataset.pgDel === 'sku' ? p.skus : p.buyButtons;
          if (arr.length >= 2) {
            arr.splice(Number(delBtn.dataset.idx), 1);
            UI.modal.dirty = true;
            refreshAll();
          }
          return;
        }
        if (e.target.closest('#pgRuleWrap [data-chg-clear]')) {
          p.ruleImg = ''; UI.modal.dirty = true; refreshAll(); return;
        }
        if (e.target.closest('#pgRuleWrap [data-chg-pick]')) {
          pickLocalImage(function (src) { p.ruleImg = src; UI.modal.dirty = true; refreshAll(); });
          return;
        }
        if (e.target.closest('#pgHeroWrap [data-chg-clear]')) {
          p.heroImg = ''; UI.modal.dirty = true; refreshAll(); return;
        }
        if (e.target.closest('#pgHeroWrap [data-chg-pick]')) {
          pickLocalImage(function (src) { p.heroImg = src; UI.modal.dirty = true; refreshAll(); });
          return;
        }
        const skuImgBox = e.target.closest('[data-pg-img]');
        if (skuImgBox) {
          const arr = skuImgBox.dataset.pgImg === 'sku' ? p.skus : p.buyButtons;
          const idx = Number(skuImgBox.dataset.idx);
          const imgKey = skuImgBox.dataset.imgKey || 'img';
          if (e.target.closest('[data-chg-clear]')) {
            arr[idx][imgKey] = '';
            if (imgKey === 'selectedImg') arr[idx].img = '';
            UI.modal.dirty = true; refreshAll(); return;
          }
          if (e.target.closest('[data-chg-pick]')) {
            pickLocalImage(function (src) {
              arr[idx][imgKey] = src;
              if (imgKey === 'selectedImg') arr[idx].img = src;
              UI.modal.dirty = true; refreshAll();
            });
            return;
          }
        }
        if (e.target.closest('[data-pg-detail-add]')) {
          pickLocalImage(function (src) { p.detailImgs.push(src); UI.modal.dirty = true; refreshAll(); });
          return;
        }
        const detTile = e.target.closest('[data-pg-detail]');
        if (detTile) {
          const idx = Number(detTile.dataset.pgDetail);
          if (e.target.closest('[data-chg-clear]')) {
            p.detailImgs.splice(idx, 1); UI.modal.dirty = true; refreshAll(); return;
          }
          if (e.target.closest('[data-chg-pick]')) {
            pickLocalImage(function (src) { p.detailImgs[idx] = src; UI.modal.dirty = true; refreshAll(); });
            return;
          }
        }
      });
      $('#chgPageSave').addEventListener('click', function () {
        const titleVal = ($('#pgTitleInp') ? $('#pgTitleInp').value : meta.title).trim();
        const internalVal = ($('#pgInternalInp') ? $('#pgInternalInp').value : meta.internalName).trim();
        if (!titleVal) {
          toast('请输入页面标题', 'error');
          return;
        }
        const hex = $('#pgColorHex').value.trim();
        if (!/^#[0-9a-fA-F]{6}$/.test(hex)) {
          toast('请输入正确的 6 位 HEX 色值，例如 #0F9F9F', 'error');
          return;
        }
        p.buttonBgColor = hex.toUpperCase();
        if (isNew) {
          const maxId = CHALLENGES.reduce(function (m, c) { return Math.max(m, Number(c.id) || 0); }, 10090);
          const newId = maxId + 1;
          const randCode = Math.random().toString(16).slice(2, 14).padEnd(12, 'a');
          CHALLENGES.unshift({
            id: newId,
            title: titleVal,
            internalName: internalVal,
            status: 'off',
            challengeCode: randCode,
            page: p,
            retain: { cancel: defaultRetainSide(), close: defaultRetainSide() }
          });
          UI.modal.dirty = false;
          closeModal(true);
          renderPage();
          toast('已新增挑战赛页面（ID ' + newId + '），H5 链接已自动生成');
        } else {
          item.title = titleVal;
          item.internalName = internalVal;
          item.page = p;
          UI.modal.dirty = false;
          closeModal(true);
          renderPage();
          toast('已保存页面配置（ID ' + item.id + '）');
        }
      });
    }
  });
}

/* ---------- 3. 挽留编辑弹窗 ---------- */
function openChallengeRetainModal(id) {
  const item = CHALLENGES.find(function (c) { return c.id === id; });
  if (!item) return;
  const locked = item.status === 'on';
  const retain = JSON.parse(JSON.stringify(item.retain || { cancel: defaultRetainSide(), close: defaultRetainSide() }));
  ['cancel', 'close'].forEach(function (k) {
    if (!retain[k]) retain[k] = defaultRetainSide();
    if (!retain[k].skus || !retain[k].skus.length) retain[k].skus = [{ skuId: '', selectedImg: '', unselectedImg: '' }];
  });
  let activeTab = 'cancel';

  function renderPanel() {
    const cur = retain[activeTab];
    const canDel = cur.skus.length >= 2;
    const triggerTxt = activeTab === 'cancel'
      ? '触发时机：用户拉起支付后点击「取消支付」时弹出'
      : '触发时机：用户在挑战赛 H5 页面点击「退出页面」时弹出';
    const rtBanner = locked ? '<div class="chg-readonly-banner">当前挑战赛处于「已上架」状态，仅支持查看（可切换两个页签查看），不可保存。如需修改请先下架。</div>' : '';
    return rtBanner + '<div class="chg-retain-tabs">' +
        '<button type="button" class="chg-retain-tab' + (activeTab === 'cancel' ? ' active' : '') + '" data-rt-tab="cancel">取消挽留</button>' +
        '<button type="button" class="chg-retain-tab' + (activeTab === 'close' ? ' active' : '') + '" data-rt-tab="close">关闭挽留</button>' +
      '</div>' +
      '<div class="chg-trigger-bar"><span>' + triggerTxt + '</span><span class="tag ' + (cur.visible === '展示' ? 'tag-green' : 'tag-gray') + '">' + cur.visible + '</span></div>' +
      '<div class="form' + (locked ? ' chg-readonly-scope' : '') + '">' +
        '<div class="form-item"><label class="label">显示</label><div class="ctrl"><div class="radio-group">' +
          '<label class="radio"><input type="radio" name="rt-visible" value="展示"' + (cur.visible === '展示' ? ' checked' : '') + '> 展示</label>' +
          '<label class="radio"><input type="radio" name="rt-visible" value="隐藏"' + (cur.visible === '隐藏' ? ' checked' : '') + '> 隐藏</label>' +
        '</div></div></div>' +
        '<div class="form-item"><label class="label">SKU样式</label><div class="ctrl"><div class="radio-group">' +
          '<label class="radio"><input type="radio" name="rt-layout" value="上下排列"' + (cur.skuLayout === '上下排列' ? ' checked' : '') + '> 上下排列</label>' +
          '<label class="radio"><input type="radio" name="rt-layout" value="左右排列"' + (cur.skuLayout === '左右排列' ? ' checked' : '') + '> 左右排列</label>' +
        '</div></div></div>' +
        '<div class="form-item" data-field="rtSkus"><label class="label">SKU配置</label><div class="ctrl">' +
          '<div class="chg-retain-tip">※ 仅有一个 SKU 配置时，可以不上传选中图与未选中图；2 个及以上时需上传区分选中态</div>' +
          '<div class="chg-card-list">' +
            cur.skus.map(function (s, idx) {
              return '<div class="chg-card-row">' +
                '<div class="chg-card-box">' +
                  chgSkuSelectHTML(s.skuId, 'data-rt-sku="' + idx + '"') +
                  '<div class="chg-sku-img-pair">' +
                    '<div class="chg-sku-img-col">' +
                      chgUploadTileHTML(s.selectedImg, { sm: true, label: '选中图', attrs: 'data-rt-img="selectedImg" data-idx="' + idx + '"' }) +
                      '<span>选中图</span>' +
                    '</div>' +
                    '<div class="chg-sku-img-col">' +
                      chgUploadTileHTML(s.unselectedImg, { sm: true, label: '未选中图', attrs: 'data-rt-img="unselectedImg" data-idx="' + idx + '"' }) +
                      '<span>未选中图</span>' +
                    '</div>' +
                  '</div>' +
                '</div>' +
                (canDel ? '<button type="button" class="chg-del-round" title="删除" data-rt-del="' + idx + '">✕</button>' : '') +
              '</div>';
            }).join('') +
          '</div>' +
          '<div style="margin-top:8px"><button type="button" class="btn primary sm" data-rt-add="1">＋ 添加SKU</button></div>' +
        '</div></div>' +
        '<div class="form-item" data-field="rtBg"><label class="label">挽留背景图</label><div class="ctrl">' +
          '<div class="chg-upload-grid">' + chgUploadTileHTML(cur.bgImg, { label: '上传背景图', attrs: 'data-rt-bg="1"' }) + '</div>' +
        '</div></div>' +
      '</div>';
  }

  openModal({
    title: '挽留编辑 · ' + item.title + '（ID ' + item.id + (locked ? ' · 已上架仅查看' : '') + '）',
    wide: true,
    ctx: { type: 'challengeRetain', id: item.id, dirty: false },
    body: '<div id="chgRetainWrap">' + renderPanel() + '</div>',
    footer: '<button type="button" class="btn" data-act="modal-close">' + (locked ? '关闭' : '取消') + '</button>' +
      '<button type="button" class="btn primary" id="chgRetainSave"' + (locked ? ' disabled title="已上架状态不可保存"' : '') + '>保存</button>',
    onMount: function () {
      const wrap = $('#chgRetainWrap');
      function redraw() { wrap.innerHTML = renderPanel(); }
      wrap.addEventListener('change', function (e) {
        if (locked) return;
        const cur = retain[activeTab];
        if (e.target.name === 'rt-visible') { cur.visible = e.target.value; UI.modal.dirty = true; redraw(); return; }
        if (e.target.name === 'rt-layout') { cur.skuLayout = e.target.value; UI.modal.dirty = true; return; }
        const sel = e.target.closest('[data-rt-sku]');
        if (sel) { cur.skus[Number(sel.dataset.rtSku)].skuId = sel.value; UI.modal.dirty = true; }
      });
      wrap.addEventListener('click', function (e) {
        const tabBtn = e.target.closest('[data-rt-tab]');
        if (tabBtn) { activeTab = tabBtn.dataset.rtTab; redraw(); return; }
        if (locked) return;
        const cur = retain[activeTab];
        if (e.target.closest('[data-rt-add]')) {
          cur.skus.push({ skuId: '', selectedImg: '', unselectedImg: '' });
          UI.modal.dirty = true; redraw(); return;
        }
        const delBtn = e.target.closest('[data-rt-del]');
        if (delBtn && cur.skus.length >= 2) {
          cur.skus.splice(Number(delBtn.dataset.rtDel), 1);
          UI.modal.dirty = true; redraw(); return;
        }
        const imgBox = e.target.closest('[data-rt-img]');
        if (imgBox) {
          const field = imgBox.dataset.rtImg;
          const idx = Number(imgBox.dataset.idx);
          if (e.target.closest('[data-chg-clear]')) {
            cur.skus[idx][field] = ''; UI.modal.dirty = true; redraw(); return;
          }
          if (e.target.closest('[data-chg-pick]')) {
            pickLocalImage(function (src) { cur.skus[idx][field] = src; UI.modal.dirty = true; redraw(); });
            return;
          }
        }
        if (e.target.closest('[data-rt-bg]')) {
          if (e.target.closest('[data-chg-clear]')) {
            cur.bgImg = ''; UI.modal.dirty = true; redraw(); return;
          }
          if (e.target.closest('[data-chg-pick]')) {
            pickLocalImage(function (src) { cur.bgImg = src; UI.modal.dirty = true; redraw(); });
          }
        }
      });
      $('#chgRetainSave').addEventListener('click', function () {
        if (locked) return;
        item.retain = retain;
        closeModal();
        toast('已保存挽留配置（取消挽留 & 关闭挽留）');
      });
    }
  });
}

/* ---------- 4. 激励编辑弹窗 ---------- */
function openChallengeIncentiveModal(id) {
  const item = CHALLENGES.find(function (c) { return c.id === id; });
  if (!item) return;
  const locked = item.status === 'on';
  const inc = Object.assign(defaultIncentive(), JSON.parse(JSON.stringify(item.incentive || {})));
  if (!inc.giftMap) inc.giftMap = {};

  // 读取页面编辑中已填入的 SKU_ID（去重）
  const pageSkus = [];
  ((item.page && item.page.skus) || []).forEach(function (s) {
    if (s.skuId && pageSkus.indexOf(String(s.skuId)) < 0) pageSkus.push(String(s.skuId));
  });

  function needsGift(type) {
    return type === '赠送会员' || type === '全额退款 + 赠送会员';
  }

  function renderForm() {
    const showGift = needsGift(inc.incentiveType);
    const banner = locked
      ? '<div class="chg-readonly-banner">当前挑战赛处于「已上架」状态，仅支持查看，不可保存。如需修改请先在列表点击「下架」。</div>'
      : '';
    const giftRows = pageSkus.length
      ? '<div class="chg-gift-list">' + pageSkus.map(function (skuId) {
          const curGift = inc.giftMap[skuId] || '';
          return '<div class="chg-gift-item">' +
            '<div class="chg-gift-head"><span>SKUID：<b>' + esc(skuId) + '</b></span><span class="chg-gift-sub">' + esc(chgSkuLabel(skuId)) + '</span></div>' +
            '<select class="sel" data-inc-gift="' + esc(skuId) + '">' +
              '<option value="">请选择赠送的SKU</option>' +
              CHALLENGE_GIFT_SKU_POOL.map(function (g) {
                return '<option value="' + esc(g.id) + '"' + (String(curGift) === g.id ? ' selected' : '') + '>' + esc(g.label) + '</option>';
              }).join('') +
            '</select>' +
          '</div>';
        }).join('') + '</div>'
      : '<div class="empty-tip">当前尚未在「页面编辑」中配置 SKU，请先前往页面编辑填入 SKU 后再进行赠送关联。</div>';

    return banner + '<div class="form' + (locked ? ' chg-readonly-scope' : '') + '" id="chgIncForm">' +
      '<div class="form-item" data-field="incType"><label class="label">是否有激励</label><div class="ctrl"><div class="radio-group">' +
        ['全额退款', '赠送会员', '全额退款 + 赠送会员', '无激励'].map(function (opt) {
          return '<label class="radio"><input type="radio" name="inc-type" value="' + opt + '"' + (inc.incentiveType === opt ? ' checked' : '') + '> ' + opt + '</label>';
        }).join('') +
      '</div></div></div>' +
      '<div class="form-item" id="chgGiftRow" data-field="incGiftMap" style="' + (showGift ? '' : 'display:none') + '">' +
        '<label class="label" style="line-height:1.45;padding-top:6px">赠送会员SKU<br>列表关联关系</label>' +
        '<div class="ctrl">' + giftRows + '</div>' +
      '</div>' +
    '</div>';
  }

  openModal({
    title: '激励配置 · ' + item.title + '（ID ' + item.id + (locked ? ' · 已上架仅查看' : '') + '）',
    wide: true,
    ctx: { type: 'challengeIncentive', id: item.id, dirty: false },
    body: '<div id="chgIncWrap">' + renderForm() + '</div>',
    footer: '<button type="button" class="btn" data-act="modal-close">' + (locked ? '关闭' : '取消') + '</button>' +
      '<button type="button" class="btn primary" id="chgIncentiveSave"' + (locked ? ' disabled title="已上架状态不可保存"' : '') + '>保存</button>',
    onMount: function () {
      if (locked) return;
      const wrap = $('#chgIncWrap');
      wrap.addEventListener('change', function (e) {
        if (e.target.name === 'inc-type') {
          inc.incentiveType = e.target.value;
          UI.modal.dirty = true;
          const row = $('#chgGiftRow');
          if (row) row.style.display = needsGift(inc.incentiveType) ? '' : 'none';
          scheduleReviewLinks();
          return;
        }
        const gSel = e.target.closest('[data-inc-gift]');
        if (gSel) {
          inc.giftMap[gSel.dataset.incGift] = gSel.value;
          UI.modal.dirty = true;
        }
      });
      $('#chgIncentiveSave').addEventListener('click', function () {
        if (locked) return;
        if (needsGift(inc.incentiveType)) {
          if (!pageSkus.length) {
            toast('请先在「页面编辑」中配置 SKU 后再关联赠送会员', 'error');
            return;
          }
          const missing = pageSkus.filter(function (skuId) { return !inc.giftMap[skuId]; });
          if (missing.length) {
            toast('请为以下 SKU 选择赠送会员 SKU：' + missing.join('、'), 'error');
            return;
          }
        }
        item.incentive = inc;
        closeModal();
        toast('已保存激励配置（ID ' + item.id + '）');
      });
    }
  });
}

/* ---------- 5. 预览弹窗（手机端 H5 + 挽留模拟） ---------- */
function openChallengePreviewModal(id) {
  const item = CHALLENGES.find(function (c) { return c.id === id; });
  if (!item) return;
  let selectedSkuIdx = 0;
  let retainMode = null; // null | 'cancel' | 'close'
  let retainSkuIdx = 0;

  function renderPreview() {
    const p = item.page || {};
    const skus = (p.skus || []).filter(function (s) { return s.skuId || s.img; });
    const btns = (p.buyButtons || []).filter(function (b) { return b.skuId || b.img; });
    const activeBtn = btns[selectedSkuIdx] || btns[0] || {};
    const bgColor = p.buttonBgColor || '#0F9F9F';
    let overlayHTML = '';
    if (retainMode) {
      const rt = (item.retain && item.retain[retainMode]) || defaultRetainSide();
      const rtSkus = (rt.skus || []).filter(function (s) { return s.skuId || s.selectedImg || s.unselectedImg; });
      const layoutCls = rt.skuLayout === '左右排列' ? 'horizontal' : 'vertical';
      overlayHTML = '<div class="chg-phone-mask">' +
        '<div class="chg-retain-popup">' +
          '<div style="font-size:12px;color:#64748b;margin-bottom:6px">' + (retainMode === 'cancel' ? '取消支付挽留' : '退出页面挽留') + '</div>' +
          (rt.bgImg ? '<img class="chg-retain-popup-bg" src="' + esc(rt.bgImg) + '" alt="">' : '<div style="padding:18px 8px;background:#f8fafc;border-radius:8px;color:#94a3b8;font-size:12px;margin-bottom:8px">未上传挽留背景图</div>') +
          (rtSkus.length ? '<div class="chg-retain-skus ' + layoutCls + '">' + rtSkus.map(function (s, i) {
            const active = i === retainSkuIdx;
            const imgSrc = active ? (s.selectedImg || s.unselectedImg) : (s.unselectedImg || s.selectedImg);
            return '<div class="chg-retain-sku-item' + (active ? ' active' : '') + '" data-pv-rsku="' + i + '">' +
              (imgSrc ? '<img src="' + esc(imgSrc) + '" alt="">' : '<div>' + esc(chgSkuLabel(s.skuId) || '未选SKU') + '</div>') +
            '</div>';
          }).join('') + '</div>' : '') +
          '<button type="button" class="btn primary sm" style="width:100%;margin-top:6px" data-pv-close-rt="1">继续支付 / 留在页面</button>' +
        '</div>' +
      '</div>';
    }
    return '<div class="chg-preview-layout">' +
      '<div class="chg-phone">' +
        '<div class="chg-phone-bar"><span>9:41</span><span>' + esc(item.title) + '</span><span>✕</span></div>' +
        '<div class="chg-phone-scroll">' +
          '<div class="chg-phone-hero">' + (p.heroImg ? '<img src="' + esc(p.heroImg) + '" alt="">' : '未配置头图') + '</div>' +
          '<div class="chg-phone-skus">' +
            (skus.length ? skus.map(function (s, i) {
              return '<div class="chg-phone-sku-card' + (i === selectedSkuIdx ? ' active' : '') + '" data-pv-sku="' + i + '">' +
                (s.img ? '<img src="' + esc(s.img) + '" alt="">' : '<div class="chg-phone-sku-fallback"><span>' + esc(chgSkuLabel(s.skuId) || 'SKU ' + (i + 1)) + '</span><b>待传图</b></div>') +
              '</div>';
            }).join('') : '<div style="text-align:center;color:#94a3b8;font-size:12px;padding:12px">未配置 SKU 卡片</div>') +
          '</div>' +
          '<div class="chg-phone-details">' +
            (p.detailImgs && p.detailImgs.length ? p.detailImgs.map(function (src) {
              return '<img src="' + esc(src) + '" alt="">';
            }).join('') : '<div style="text-align:center;color:#94a3b8;font-size:12px;padding:24px 12px">未配置页面详情图</div>') +
          '</div>' +
        '</div>' +
        '<div class="chg-phone-foot" style="background:' + esc(bgColor) + '">' +
          '<button type="button" class="chg-phone-buy-btn" style="background:' + esc(bgColor) + '" data-pv-buy="1">' +
            (activeBtn.img ? '<img src="' + esc(activeBtn.img) + '" alt="">' : '立即报名参与挑战') +
          '</button>' +
        '</div>' +
        overlayHTML +
      '</div>' +
      '<div class="chg-preview-panel">' +
        '<div class="chg-preview-box">' +
          '<h4>基础规则</h4>' +
          '<div><b>ID：</b>' + item.id + '</div>' +
          '<div><b>状态：</b>' + (item.status === 'on' ? '已上架' : '已下架') + '</div>' +
          '<div><b>持续时间：</b>' + ((item.startDate || item.endDate) ? esc((item.startDate || '不限') + ' ~ ' + (item.endDate || '不限')) : '无时间限制') + '</div>' +
          '<div><b>打卡规则：</b>' + esc(chgRuleSummary(item)) + '</div>' +
        '</div>' +
        '<div class="chg-preview-box">' +
          '<h4>固定 H5 链接</h4>' +
          '<div style="word-break:break-all;font-family:monospace;font-size:11.5px;color:#0f766e">' + esc(challengeUrl(item)) + '</div>' +
          '<div class="chg-preview-btns"><button type="button" class="btn sm" data-act="chg-copy" data-id="' + item.id + '">复制 H5 链接</button></div>' +
        '</div>' +
        '<div class="chg-preview-box">' +
          '<h4>挽留弹窗交互模拟</h4>' +
          '<div>取消挽留（取消支付）：<b>' + esc((item.retain && item.retain.cancel && item.retain.cancel.visible) || '隐藏') + '</b></div>' +
          '<div>关闭挽留（退出页面）：<b>' + esc((item.retain && item.retain.close && item.retain.close.visible) || '隐藏') + '</b></div>' +
          '<div class="chg-preview-btns">' +
            '<button type="button" class="btn sm" data-pv-trigger="cancel">模拟取消支付</button>' +
            '<button type="button" class="btn sm" data-pv-trigger="close">模拟退出页面</button>' +
            (retainMode ? '<button type="button" class="btn sm" data-pv-close-rt="1">关闭弹窗</button>' : '') +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  openModal({
    title: '页面预览 · ' + item.title + '（ID ' + item.id + '）',
    wide: true,
    ctx: { type: 'challengePreview', id: item.id },
    body: '<div id="chgPreviewWrap">' + renderPreview() + '</div>',
    footer: '<button type="button" class="btn primary" data-act="modal-close">关闭预览</button>',
    onMount: function () {
      const wrap = $('#chgPreviewWrap');
      function redraw() { wrap.innerHTML = renderPreview(); }
      wrap.addEventListener('click', function (e) {
        const skuEl = e.target.closest('[data-pv-sku]');
        if (skuEl) { selectedSkuIdx = Number(skuEl.dataset.pvSku); redraw(); return; }
        const rskuEl = e.target.closest('[data-pv-rsku]');
        if (rskuEl) { retainSkuIdx = Number(rskuEl.dataset.pvRsku); redraw(); return; }
        if (e.target.closest('[data-pv-close-rt]')) { retainMode = null; redraw(); return; }
        if (e.target.closest('[data-pv-buy]')) { toast('已模拟点击报名按钮（将拉起对应 SKU 支付）', 'info'); return; }
        const trig = e.target.closest('[data-pv-trigger]');
        if (trig) {
          const mode = trig.dataset.pvTrigger;
          const rt = item.retain && item.retain[mode];
          if (!rt || rt.visible !== '展示') {
            toast((mode === 'cancel' ? '取消挽留' : '关闭挽留') + '当前设置为「隐藏」，前台不会弹出', 'info');
            return;
          }
          retainMode = mode;
          retainSkuIdx = 0;
          redraw();
        }
      });
    }
  });
}

function copyChallengeLink(id) {
  const item = CHALLENGES.find(function (c) { return c.id === id; });
  if (!item) return;
  const url = challengeUrl(item);
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url).catch(function () {});
  }
  toast('已复制 H5 链接：' + url);
}


/* =========================================================
   运营配置 · 合规控制（合规配置 / 激进配置）
   ========================================================= */
const CMP_DAYS = [
  { v: 1, l: '周一' }, { v: 2, l: '周二' }, { v: 3, l: '周三' },
  { v: 4, l: '周四' }, { v: 5, l: '周五' }, { v: 6, l: '周六' }, { v: 7, l: '周日' }
];
const CMP_PLATFORMS = ['IOS', '安卓', '华为', '鸿蒙'];

const CMP_TIME_OPTS = (function () {
  const arr = [];
  for (let h = 0; h <= 24; h++) {
    const hh = String(h).padStart(2, '0');
    arr.push(hh + ':00');
    if (h < 24) arr.push(hh + ':30');
  }
  return arr;
})();

function defaultComplianceData() {
  return {
    compliance: {
      times: [
        { days: [1, 2, 3, 4, 5], start: '08:00', end: '20:00' }
      ],
      platforms: ['IOS', '安卓', '华为', '鸿蒙']
    },
    aggressive: {
      times: [
        { days: [1, 2, 3, 4, 5], start: '20:00', end: '08:00' },
        { days: [6, 7], start: '00:00', end: '24:00' }
      ],
      platforms: ['IOS', '安卓', '华为', '鸿蒙']
    }
  };
}

let COMPLIANCE_CFG = defaultComplianceData();

function cmpFormatDays(days) {
  if (!days || !days.length) return '未选日期';
  const sorted = days.slice().sort(function (a, b) { return a - b; });
  const nameOf = function (v) { return (CMP_DAYS.find(function (d) { return d.v === v; }) || {}).l || ''; };
  if (sorted.length === 7) return '周一至周日';
  let contiguous = true;
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] !== sorted[i - 1] + 1) { contiguous = false; break; }
  }
  if (contiguous && sorted.length >= 2) return nameOf(sorted[0]) + '至' + nameOf(sorted[sorted.length - 1]);
  return sorted.map(nameOf).join('、');
}

function cmpSummaryText(cfg) {
  if (!cfg.times || !cfg.times.length) return '未配置生效时间';
  return cfg.times.map(function (t) {
    return cmpFormatDays(t.days) + ' ' + t.start + '-' + t.end;
  }).join('，');
}

function cmpTimeSelectHTML(val, kind, idx, bound) {
  const opts = bound === 'start' ? CMP_TIME_OPTS.slice(0, -1) : CMP_TIME_OPTS;
  return '<select class="sel cmp-time-sel" data-cmp-time="' + kind + '" data-idx="' + idx + '" data-bound="' + bound + '">' +
    opts.map(function (t) {
      return '<option value="' + t + '"' + (val === t ? ' selected' : '') + '>' + t + '</option>';
    }).join('') +
  '</select>';
}

function cmpSectionHTML(kind, title, barCls) {
  const cfg = COMPLIANCE_CFG[kind];
  const canDel = cfg.times.length >= 2;
  const allUsed = new Set();
  cfg.times.forEach(function (row) {
    (row.days || []).forEach(function (dv) { allUsed.add(dv); });
  });
  const canAddMore = allUsed.size < 7;

  const timeRows = cfg.times.map(function (t, idx) {
    const usedByOthers = new Set();
    cfg.times.forEach(function (other, j) {
      if (j === idx) return;
      (other.days || []).forEach(function (dv) { usedByOthers.add(dv); });
    });
    return '<div class="cmp-time-row">' +
      '<div class="cmp-week-group">' +
        CMP_DAYS.map(function (d) {
          const active = t.days.indexOf(d.v) >= 0;
          const taken = !active && usedByOthers.has(d.v);
          return '<button type="button" class="cmp-day-chip' + (active ? ' active' : '') + '"' +
            (taken ? ' disabled title="该日期已在当前配置的其他时段中设置，每天仅允许一条时间数据"' : '') +
            ' data-cmp-day="' + kind + '" data-idx="' + idx + '" data-day="' + d.v + '">' + d.l + '</button>';
        }).join('') +
      '</div>' +
      '<div class="cmp-time-range">' +
        cmpTimeSelectHTML(t.start, kind, idx, 'start') +
        '<span class="cmp-time-sep">至</span>' +
        cmpTimeSelectHTML(t.end, kind, idx, 'end') +
      '</div>' +
      (canDel ? '<button type="button" class="chg-del-round" title="删除该时段" data-cmp-del-time="' + kind + '" data-idx="' + idx + '">✕</button>' : '') +
    '</div>';
  }).join('');

  function checkRow(field, label, options, rowId) {
    const selected = cfg[field] || [];
    const allSelected = selected.length === options.length;
    return '<div class="form-item"' + (rowId ? ' id="' + rowId + '"' : '') + '>' +
      '<label class="label req">' + label + '</label>' +
      '<div class="ctrl"><div class="cmp-check-wrap">' +
        options.map(function (opt) {
          const checked = selected.indexOf(opt) >= 0;
          return '<label class="cmp-check-item"><input type="checkbox" data-cmp-chk="' + kind + '" data-field="' + field + '" value="' + esc(opt) + '"' + (checked ? ' checked' : '') + '> ' + esc(opt) + '</label>';
        }).join('') +
        '<button type="button" class="cmp-check-all" data-cmp-all="' + kind + '" data-field="' + field + '">' + (allSelected ? '清空' : '全选') + '</button>' +
      '</div></div>' +
    '</div>';
  }

  return '<div class="cmp-card">' +
    '<div class="cmp-card-head">' +
      '<div class="cmp-card-title">' +
        '<span class="bar ' + (barCls || '') + '"></span>' +
        '<span>' + esc(title) + '</span>' +
        '<span class="cmp-summary" id="cmp-sum-' + kind + '">' + esc(cmpSummaryText(cfg)) + '</span>' +
      '</div>' +
    '</div>' +
    '<div class="cmp-card-body"><div class="form" style="padding:2px 0">' +
      '<div class="form-item" id="cmp-time-' + kind + '">' +
        '<label class="label req">生效时间</label>' +
        '<div class="ctrl">' +
          '<div class="cmp-time-list">' + timeRows + '</div>' +
          '<div style="margin-top:4px"><button type="button" class="btn sm" data-cmp-add="' + kind + '"' + (canAddMore ? '' : ' disabled title="周一至周日已全部配置，同一配置下每天仅允许一条时间数据"') + '>＋ 添加日期</button>' +
          '<span class="hint" style="margin-left:10px">同一配置下周一至周日每天仅允许一条时间数据（24 小时制，支持跨午夜，如 20:00 至 08:00）</span></div>' +
        '</div>' +
      '</div>' +
      checkRow('platforms', '平台', CMP_PLATFORMS, 'cmp-dim-' + kind) +
    '</div></div>' +
  '</div>';
}

function compliancePageHTML() {
  return '<div class="page" id="cmpPage">' +
    cmpSectionHTML('compliance', '合规配置', '') +
    cmpSectionHTML('aggressive', '激进配置', 'aggressive') +
    '<div class="cmp-footer-bar">' +
      '<button type="button" class="btn primary" id="cmpSaveBtn" data-cmp-save="1">保存配置</button>' +
      '<button type="button" class="btn" id="cmpResetBtn" data-cmp-reset="1">恢复默认示例</button>' +
    '</div>' +
  '</div>';
}

function bindCompliancePage() {
  const root = $('#cmpPage');
  if (!root) return;
  root.addEventListener('click', function (e) {
    const dayBtn = e.target.closest('[data-cmp-day]');
    if (dayBtn) {
      if (dayBtn.disabled) return;
      const kind = dayBtn.dataset.cmpDay;
      const idx = Number(dayBtn.dataset.idx);
      const day = Number(dayBtn.dataset.day);
      const arr = COMPLIANCE_CFG[kind].times[idx].days;
      const pos = arr.indexOf(day);
      if (pos >= 0) {
        arr.splice(pos, 1);
      } else {
        const dup = COMPLIANCE_CFG[kind].times.some(function (row, j) {
          return j !== idx && (row.days || []).indexOf(day) >= 0;
        });
        if (dup) {
          toast('同一配置下周一至周日每天只能有一条时间数据', 'error');
          return;
        }
        arr.push(day);
        arr.sort(function (a, b) { return a - b; });
      }
      renderPage();
      return;
    }
    const addBtn = e.target.closest('[data-cmp-add]');
    if (addBtn) {
      const kind = addBtn.dataset.cmpAdd;
      const used = new Set();
      COMPLIANCE_CFG[kind].times.forEach(function (row) {
        (row.days || []).forEach(function (dv) { used.add(dv); });
      });
      const remaining = [1, 2, 3, 4, 5, 6, 7].filter(function (dv) { return !used.has(dv); });
      if (!remaining.length) {
        toast('周一至周日已全部配置，同一配置下每天只能有一条时间数据', 'error');
        return;
      }
      COMPLIANCE_CFG[kind].times.push({ days: remaining, start: '00:00', end: '24:00' });
      renderPage();
      return;
    }
    const delBtn = e.target.closest('[data-cmp-del-time]');
    if (delBtn) {
      const kind = delBtn.dataset.cmpDelTime;
      const idx = Number(delBtn.dataset.idx);
      if (COMPLIANCE_CFG[kind].times.length >= 2) {
        COMPLIANCE_CFG[kind].times.splice(idx, 1);
        renderPage();
      }
      return;
    }
    const allBtn = e.target.closest('[data-cmp-all]');
    if (allBtn) {
      const kind = allBtn.dataset.cmpAll;
      const field = allBtn.dataset.field;
      const pool = CMP_PLATFORMS;
      COMPLIANCE_CFG[kind][field] = COMPLIANCE_CFG[kind][field].length === pool.length ? [] : pool.slice();
      renderPage();
      return;
    }
    if (e.target.closest('[data-cmp-reset]')) {
      COMPLIANCE_CFG = defaultComplianceData();
      renderPage();
      toast('已恢复默认合规控制示例配置', 'info');
      return;
    }
    if (e.target.closest('[data-cmp-save]')) {
      const pairs = [['compliance', '合规配置'], ['aggressive', '激进配置']];
      for (let i = 0; i < pairs.length; i++) {
        const key = pairs[i][0], label = pairs[i][1];
        const cfg = COMPLIANCE_CFG[key];
        if (!cfg.times.length || cfg.times.some(function (t) { return !t.days.length; })) {
          toast(label + '：每条生效时间请至少选择一天（周一至周日）', 'error');
          return;
        }
        const seenDays = new Set();
        for (let r = 0; r < cfg.times.length; r++) {
          const ds = cfg.times[r].days || [];
          for (let k = 0; k < ds.length; k++) {
            if (seenDays.has(ds[k])) {
              const dn = (CMP_DAYS.find(function (x) { return x.v === ds[k]; }) || {}).l || ('周' + ds[k]);
              toast(label + '：' + dn + ' 存在多条时间数据，同一配置下每天只能配置一条', 'error');
              return;
            }
            seenDays.add(ds[k]);
          }
        }
        if (!cfg.platforms.length) { toast(label + '：请至少选择一个平台', 'error'); return; }
      }
      // 校验合规 + 激进是否覆盖全部 7×24 小时，且禁止同平台同时段重叠
      const toSlot = function (hhmm) {
        const parts = hhmm.split(':');
        return Number(parts[0]) * 2 + (Number(parts[1]) >= 30 ? 1 : 0);
      };
      const slotToStr = function (s) {
        const h = Math.floor(s / 2), m = (s % 2) ? '30' : '00';
        return String(h).padStart(2, '0') + ':' + m;
      };
      const covered = {};
      const covBy = { compliance: {}, aggressive: {} };
      for (let d = 1; d <= 7; d++) {
        covered[d] = new Array(48).fill(false);
        covBy.compliance[d] = new Array(48).fill(false);
        covBy.aggressive[d] = new Array(48).fill(false);
      }
      ['compliance', 'aggressive'].forEach(function (k) {
        COMPLIANCE_CFG[k].times.forEach(function (t) {
          const s = toSlot(t.start), en = toSlot(t.end);
          t.days.forEach(function (d) {
            if (s < en) {
              for (let x = s; x < en; x++) { covered[d][x] = true; covBy[k][d][x] = true; }
            } else if (s > en) {
              for (let x = s; x < 48; x++) { covered[d][x] = true; covBy[k][d][x] = true; }
              for (let x = 0; x < en; x++) { covered[d][x] = true; covBy[k][d][x] = true; }
            }
          });
        });
      });
      for (let d = 1; d <= 7; d++) {
        const missIdx = covered[d].indexOf(false);
        if (missIdx >= 0) {
          let endMiss = missIdx;
          while (endMiss < 48 && !covered[d][endMiss]) endMiss++;
          const dayName = (CMP_DAYS.find(function (x) { return x.v === d; }) || {}).l || ('周' + d);
          toast('生效时间未全覆盖（无法保存）：缺少 ' + dayName + ' ' + slotToStr(missIdx) + '-' + slotToStr(endMiss), 'error');
          return;
        }
      }
      // 校验同平台同时段是否存在重叠冲突
      const dupPlat = COMPLIANCE_CFG.compliance.platforms.filter(function (x) {
        return COMPLIANCE_CFG.aggressive.platforms.indexOf(x) >= 0;
      });
      if (dupPlat.length) {
        for (let d = 1; d <= 7; d++) {
          let ovStart = -1;
          for (let x = 0; x < 48; x++) {
            if (covBy.compliance[d][x] && covBy.aggressive[d][x]) { ovStart = x; break; }
          }
          if (ovStart >= 0) {
            let ovEnd = ovStart;
            while (ovEnd < 48 && covBy.compliance[d][ovEnd] && covBy.aggressive[d][ovEnd]) ovEnd++;
            const dayName = (CMP_DAYS.find(function (x) { return x.v === d; }) || {}).l || ('周' + d);
            toast('配置存在重叠冲突（无法保存）：' + dayName + ' ' + slotToStr(ovStart) + '-' + slotToStr(ovEnd) + '（平台：' + dupPlat.join('、') + '）同时命中合规与激进配置', 'error');
            return;
          }
        }
      }
      // 校验合规 + 激进合集是否覆盖全部平台
      const platSet = new Set(COMPLIANCE_CFG.compliance.platforms.concat(COMPLIANCE_CFG.aggressive.platforms));
      const missingPlats = CMP_PLATFORMS.filter(function (x) { return !platSet.has(x); });
      if (missingPlats.length) {
        toast('平台未全覆盖（无法保存），缺少：' + missingPlats.join('、'), 'error');
        return;
      }

      toast('校验通过，合规控制配置已保存（7×24h 及 4 平台全覆盖且无重叠冲突）');
    }
  });
  root.addEventListener('change', function (e) {
    const tSel = e.target.closest('[data-cmp-time]');
    if (tSel) {
      const kind = tSel.dataset.cmpTime;
      const idx = Number(tSel.dataset.idx);
      const bound = tSel.dataset.bound;
      COMPLIANCE_CFG[kind].times[idx][bound] = tSel.value;
      const sum = $('#cmp-sum-' + kind);
      if (sum) sum.textContent = cmpSummaryText(COMPLIANCE_CFG[kind]);
      return;
    }
    const chk = e.target.closest('[data-cmp-chk]');
    if (chk) {
      const kind = chk.dataset.cmpChk;
      const field = chk.dataset.field;
      const val = chk.value;
      const arr = COMPLIANCE_CFG[kind][field];
      const pos = arr.indexOf(val);
      if (chk.checked && pos < 0) arr.push(val);
      if (!chk.checked && pos >= 0) arr.splice(pos, 1);
      renderPage();
    }
  });
}

/* =========================================================
   运营配置 · 下单弹窗合规控制（列表 + 添加/编辑弹窗 · 新增平台字段）
   ========================================================= */
const OPC_PLATFORMS = ['IOS', 'OPPO', '华为', '鸿蒙', '安卓其他'];
let opcIdSeed = 3;
const OPC_STATE = {
  filterPlatform: '',
  list: [
    {
      id: 1,
      platforms: ['IOS', '华为', '鸿蒙'],
      times: [{ days: [1, 2, 3, 4, 5], start: '08:00', end: '20:00' }],
      updatedAt: '2026-12-14 14:20:00'
    },
    {
      id: 2,
      platforms: ['OPPO', '安卓其他'],
      times: [{ days: [1, 2, 3, 4, 5, 6, 7], start: '09:00', end: '18:00' }],
      updatedAt: '2026-12-15 11:05:12'
    }
  ]
};

function opcTimeSummary(times) {
  if (!times || !times.length) return '未配置合规时段（全天自动展示激进文案）';
  return times.map(function (t) { return cmpFormatDays(t.days) + ' ' + t.start + '-' + t.end; }).join('；');
}

function orderPopupCompliancePageHTML() {
  const fPlat = OPC_STATE.filterPlatform;
  const rows = OPC_STATE.list.filter(function (item) {
    if (fPlat && (item.platforms || []).indexOf(fPlat) < 0) return false;
    return true;
  });

  const tbody = rows.length ? rows.map(function (item) {
    const platTags = (item.platforms || []).map(function (p) {
      return '<span class="tag tag-teal" style="margin:0 4px 4px 0">' + esc(p) + '</span>';
    }).join('');
    const sum = opcTimeSummary(item.times);
    return '<tr>' +
      '<td class="col-center"><b>' + item.id + '</b></td>' +
      '<td>' + platTags + '</td>' +
      '<td><div class="chg-rule-txt">' + esc(sum) + '</div></td>' +
      '<td style="font-size:12px;color:#64748b">' + esc(item.updatedAt || '—') + '</td>' +
      '<td><div class="chg-ops">' +
        '<button type="button" class="op-link" data-opc-edit="' + item.id + '">编辑</button>' +
        '<button type="button" class="op-link danger" data-opc-del-row="' + item.id + '">删除</button>' +
      '</div></td>' +
    '</tr>';
  }).join('') : '<tr><td colspan="5" style="text-align:center;color:#98a2b3;padding:36px 0">暂无下单弹窗合规控制配置，点击右上角「＋ 添加」新增</td></tr>';

  return '<div class="page" id="opcPage">' +
    '<div class="query-card">' +
      '<div class="q-item"><label>平台</label><select class="sel" id="opcFilterPlatform" style="width:150px">' +
        '<option value="">全部平台</option>' +
        OPC_PLATFORMS.map(function (p) {
          return '<option value="' + esc(p) + '"' + (fPlat === p ? ' selected' : '') + '>' + esc(p) + '</option>';
        }).join('') +
      '</select></div>' +
      '<div class="q-actions">' +
        '<button type="button" class="btn primary" id="opcSearchBtn">搜索</button>' +
        '<button type="button" class="btn" id="opcResetBtn">重置</button>' +
        '<button type="button" class="btn primary" id="opcAddConfigBtn">＋ 添加</button>' +
      '</div>' +
    '</div>' +
    '<div class="card">' +
      '<div class="card-head">' +
        '<div class="card-title"><span class="bar"></span>下单弹窗合规控制列表 <span class="card-sub">共 ' + rows.length + ' 条 · 按平台配置合规生效时段，未命中或未配置时段自动展示激进文案</span></div>' +
      '</div>' +
      '<div class="table-wrap"><table class="grid chg-table"><colgroup>' +
        '<col style="width:72px"><col style="width:260px"><col style="width:420px"><col style="width:165px"><col style="width:115px">' +
      '</colgroup>' +
      '<thead><tr><th class="col-center">ID</th><th>平台</th><th>合规生效时间（未命中走激进文案）</th><th>更新时间</th><th>操作</th></tr></thead>' +
      '<tbody id="opcTbody">' + tbody + '</tbody></table></div>' +
    '</div>' +
  '</div>';
}

function bindOrderPopupCompliancePage() {
  const sBtn = $('#opcSearchBtn');
  if (sBtn) sBtn.onclick = function () {
    OPC_STATE.filterPlatform = ($('#opcFilterPlatform') || {}).value || '';
    renderPage();
  };
  const rBtn = $('#opcResetBtn');
  if (rBtn) rBtn.onclick = function () {
    OPC_STATE.filterPlatform = '';
    renderPage();
  };
  const addBtn = $('#opcAddConfigBtn');
  if (addBtn) addBtn.onclick = function () { openOpcModal(null); };
  const tbody = $('#opcTbody');
  if (tbody) tbody.onclick = function (e) {
    const eb = e.target.closest('[data-opc-edit]');
    if (eb) { openOpcModal(Number(eb.dataset.opcEdit)); return; }
    const db = e.target.closest('[data-opc-del-row]');
    if (db) {
      const id = Number(db.dataset.opcDelRow);
      const idx = OPC_STATE.list.findIndex(function (x) { return x.id === id; });
      if (idx >= 0) {
        OPC_STATE.list.splice(idx, 1);
        toast('已删除配置 ID ' + id);
        renderPage();
      }
    }
  };
}

function openOpcModal(editId) {
  const existing = editId ? OPC_STATE.list.find(function (x) { return x.id === editId; }) : null;
  const draft = existing ? {
    id: existing.id,
    platforms: (existing.platforms || []).slice(),
    times: JSON.parse(JSON.stringify(existing.times || []))
  } : {
    id: null,
    platforms: [],
    times: [{ days: [1, 2, 3, 4, 5], start: '08:00', end: '20:00' }]
  };

  function redraw() {
    const bodyEl = $('#opcModalBody');
    if (!bodyEl) return;
    const times = draft.times || [];
    const summary = opcTimeSummary(times);
    const usedByOther = function (rowIdx, dayVal) {
      return times.some(function (t, i) { return i !== rowIdx && (t.days || []).indexOf(dayVal) >= 0; });
    };
    const allUsedDays = new Set();
    times.forEach(function (t) { (t.days || []).forEach(function (d) { allUsedDays.add(d); }); });
    const canAddMore = allUsedDays.size < 7;
    const allPlatSelected = draft.platforms.length === OPC_PLATFORMS.length;

    const timeRowsHTML = times.length ? times.map(function (t, idx) {
      const startOpts = CMP_TIME_OPTS.slice(0, -1).map(function (v) {
        return '<option value="' + v + '"' + (t.start === v ? ' selected' : '') + '>' + v + '</option>';
      }).join('');
      const endOpts = CMP_TIME_OPTS.map(function (v) {
        return '<option value="' + v + '"' + (t.end === v ? ' selected' : '') + '>' + v + '</option>';
      }).join('');
      return '<div class="cmp-time-row">' +
        '<div class="cmp-week-group">' +
          CMP_DAYS.map(function (d) {
            const active = t.days.indexOf(d.v) >= 0;
            const taken = !active && usedByOther(idx, d.v);
            return '<button type="button" class="cmp-day-chip' + (active ? ' active' : '') + '" data-opc-day="' + idx + '" data-day="' + d.v + '"' + (taken ? ' disabled title="该天已在其他时段中配置，每天仅支持一条时间数据"' : '') + '>' + d.l + '</button>';
          }).join('') +
        '</div>' +
        '<div class="cmp-time-range">' +
          '<select class="sel cmp-time-sel" data-opc-time="' + idx + '" data-bound="start">' + startOpts + '</select>' +
          '<span class="cmp-time-sep">至</span>' +
          '<select class="sel cmp-time-sel" data-opc-time="' + idx + '" data-bound="end">' + endOpts + '</select>' +
        '</div>' +
        '<button type="button" class="chg-del-round" title="删除该时段" data-opc-del="' + idx + '">✕</button>' +
      '</div>';
    }).join('') : '<div class="opc-empty-time">当前未配置任何合规生效时间段：所有时段将自动展示下方「激进版下单弹窗文案」。点击「＋ 添加日期」可配置合规生效时段。</div>';

    bodyEl.innerHTML =
      '<div class="cmp-card" style="box-shadow:none;border:1px solid #e5e9ef">' +
        '<div class="cmp-card-head">' +
          '<div class="cmp-card-title">' +
            '<span class="bar"></span>' +
            '<span>合规配置</span>' +
            '<span class="cmp-summary" id="opcModalSummary">' + esc(summary) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="cmp-card-body"><div class="form" style="padding:2px 0">' +
          '<div class="form-item" id="opc-plat-row" data-field="opcPlatforms">' +
            '<label class="label req">平台</label>' +
            '<div class="ctrl"><div class="cmp-check-wrap">' +
              OPC_PLATFORMS.map(function (opt) {
                const checked = draft.platforms.indexOf(opt) >= 0;
                return '<label class="cmp-check-item"><input type="checkbox" data-opc-plat="' + esc(opt) + '"' + (checked ? ' checked' : '') + '> ' + esc(opt) + '</label>';
              }).join('') +
              '<button type="button" class="cmp-check-all" id="opcPlatAll">' + (allPlatSelected ? '清空' : '全选') + '</button>' +
            '</div></div>' +
          '</div>' +
          '<div class="form-item" id="opc-time-row">' +
            '<label class="label">生效时间</label>' +
            '<div class="ctrl">' +
              '<div class="cmp-time-list">' + timeRowsHTML + '</div>' +
              '<div style="margin-top:4px">' +
                '<button type="button" class="btn sm" id="opcAddBtn" data-opc-add="1"' + (canAddMore ? '' : ' disabled title="周一至周日 7 天均已配置"') + '>＋ 添加日期</button>' +
                '<span class="hint" style="margin-left:10px">周一至周日每天仅支持配置 1 条时间数据（24 小时制）；未配置或非命中时段自动展示激进文案</span>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div></div>' +
      '</div>' +
      '<div class="cmp-card" id="opcSampleCard" style="box-shadow:none;border:1px solid #e5e9ef;margin-bottom:0">' +
        '<div class="cmp-card-head">' +
          '<div class="cmp-card-title">' +
            '<span class="bar aggressive"></span>' +
            '<span>下单弹窗文案示例</span>' +
            '<span class="tag tag-gray">服务端取值 · 只读不可修改</span>' +
          '</div>' +
        '</div>' +
        '<div class="cmp-card-body">' +
          '<div class="opc-readonly-grid">' +
            '<div class="opc-sample-box">' +
              '<div class="opc-sample-head">' +
                '<span class="opc-sample-title">合规版下单弹窗文案</span>' +
                '<span class="tag tag-teal">命中上方合规时段展示</span>' +
              '</div>' +
              '<div class="opc-sample-row"><b>VIP 包年（示例）</b>请阅读《会员协议》与《自动续订协议》，确认开通自动续费。每隔 365 天自动从支付账户扣款 98 元进行续费，到期前 5 天通过站内消息/短信/系统通知提醒用户。续费可随时取消，取消后不再自动续费。</div>' +
              '<div class="opc-sample-row"><b>VIP 包月（示例）</b>请阅读《会员协议》与《自动续订协议》，确认开通自动续费。每隔 31 天自动从支付账户扣款 48 元进行续费，到期前 5 天通过站内消息/短信/系统通知提醒用户。续费可随时取消，取消后不再自动续费。</div>' +
            '</div>' +
            '<div class="opc-sample-box">' +
              '<div class="opc-sample-head">' +
                '<span class="opc-sample-title">激进版下单弹窗文案</span>' +
                '<span class="tag tag-orange">未配置 / 非合规时段自动展示</span>' +
              '</div>' +
              '<div class="opc-sample-row"><b>通用自动续订套餐（示例）</b>请阅读《会员协议》与《自动续订协议》，确认开通自动续费。</div>' +
              '<div class="hint" style="margin-top:2px">※ 以上文案内容由服务端统一维护与下发，本页仅作只读预览，不支持后台编辑修改。</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    bodyEl.onclick = function (e) {
      if (e.target.id === 'opcPlatAll') {
        draft.platforms = draft.platforms.length === OPC_PLATFORMS.length ? [] : OPC_PLATFORMS.slice();
        UI.modal.dirty = true;
        redraw();
        return;
      }
      const dayBtn = e.target.closest('[data-opc-day]');
      if (dayBtn && !dayBtn.disabled) {
        const idx = Number(dayBtn.dataset.opcDay);
        const day = Number(dayBtn.dataset.day);
        const arr = draft.times[idx].days;
        const pos = arr.indexOf(day);
        if (pos >= 0) {
          arr.splice(pos, 1);
        } else {
          const dup = draft.times.some(function (t, i) { return i !== idx && t.days.indexOf(day) >= 0; });
          if (dup) { toast('该天已在其他时段中配置，每天只能有一条时间数据', 'error'); return; }
          arr.push(day);
          arr.sort(function (a, b) { return a - b; });
        }
        UI.modal.dirty = true;
        redraw();
        return;
      }
      if (e.target.closest('[data-opc-add]')) {
        const used = new Set();
        draft.times.forEach(function (t) { (t.days || []).forEach(function (d) { used.add(d); }); });
        const remain = [1, 2, 3, 4, 5, 6, 7].filter(function (d) { return !used.has(d); });
        if (!remain.length) { toast('周一至周日 7 天均已配置，每天只能有一条时间数据', 'error'); return; }
        draft.times.push({ days: remain, start: '08:00', end: '20:00' });
        UI.modal.dirty = true;
        redraw();
        return;
      }
      const delBtn = e.target.closest('[data-opc-del]');
      if (delBtn) {
        draft.times.splice(Number(delBtn.dataset.opcDel), 1);
        UI.modal.dirty = true;
        redraw();
      }
    };

    bodyEl.onchange = function (e) {
      const pChk = e.target.closest('[data-opc-plat]');
      if (pChk) {
        const val = pChk.dataset.opcPlat;
        const pos = draft.platforms.indexOf(val);
        if (pChk.checked && pos < 0) draft.platforms.push(val);
        if (!pChk.checked && pos >= 0) draft.platforms.splice(pos, 1);
        UI.modal.dirty = true;
        redraw();
        return;
      }
      const tSel = e.target.closest('[data-opc-time]');
      if (tSel) {
        const idx = Number(tSel.dataset.opcTime);
        const bound = tSel.dataset.bound;
        draft.times[idx][bound] = tSel.value;
        UI.modal.dirty = true;
        const sum = $('#opcModalSummary');
        if (sum) sum.textContent = opcTimeSummary(draft.times);
      }
    };
    renderReviewNotes();
  }

  openModal({
    title: existing ? ('编辑下单弹窗合规控制 · ID ' + existing.id) : '添加下单弹窗合规控制',
    wide: true,
    ctx: { type: 'opcForm', id: draft.id, dirty: false },
    body: '<div id="opcModalBody"></div>',
    footer: '<button type="button" class="btn" data-act="modal-close">取消</button><button type="button" class="btn primary" id="opcSaveBtn">保存配置</button>',
    onMount: function () {
      redraw();
      $('#opcSaveBtn').onclick = function () {
        if (!draft.platforms.length) { toast('请至少选择一个平台', 'error'); return; }
        // 校验同一平台不重复出现在多条配置中
        const conflict = draft.platforms.filter(function (p) {
          return OPC_STATE.list.some(function (row) {
            return row.id !== draft.id && (row.platforms || []).indexOf(p) >= 0;
          });
        });
        if (conflict.length) {
          toast('平台「' + conflict.join('、') + '」已在其他配置中设置，请勿重复配置', 'error');
          return;
        }
        const times = draft.times || [];
        const seen = new Set();
        for (let i = 0; i < times.length; i++) {
          if (!times[i].days || !times[i].days.length) {
            toast('第 ' + (i + 1) + ' 条生效时间请至少选择一天（周一至周日），或删除该行', 'error');
            return;
          }
          for (let j = 0; j < times[i].days.length; j++) {
            const d = times[i].days[j];
            if (seen.has(d)) {
              const dn = (CMP_DAYS.find(function (x) { return x.v === d; }) || {}).l || ('周' + d);
              toast(dn + ' 存在多条时间数据，每天只能配置一条', 'error');
              return;
            }
            seen.add(d);
          }
        }
        const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 19);
        if (existing) {
          existing.platforms = draft.platforms.slice();
          existing.times = JSON.parse(JSON.stringify(times));
          existing.updatedAt = nowStr;
          toast('已保存下单弹窗合规控制 · ID ' + existing.id);
        } else {
          const nid = opcIdSeed++;
          OPC_STATE.list.unshift({
            id: nid,
            platforms: draft.platforms.slice(),
            times: JSON.parse(JSON.stringify(times)),
            updatedAt: nowStr
          });
          toast('已新增下单弹窗合规控制 · ID ' + nid);
        }
        closeModal(true);
        renderPage();
      };
    }
  });
}

/* =========================================================
   运营配置 · OB 策略配置（含问卷目标按平台分组多选 · 方案一）
   ========================================================= */
const OB_PLATFORMS = ['ios', '华为', '安卓其他', '鸿蒙'];
const OB_USERS = ['新增用户', '沉默用户'];
const OB_CHANNELS = ['自然', '今日头条', '快手', '广点通', '百度', '网易', '小红书'];
const OB_AGES = ['18岁以下', '18-24', '25-30', '31-40', '40-50', '50岁以上'];

// 各平台当前生效的问卷目标选项（底层按 platform:goal_id 存，不按中文文案匹配）
const OB_PLATFORM_GOALS = {
  ios: [
    { id: 'ios:1', label: '快速入睡' },
    { id: 'ios:2', label: '告别失眠' },
    { id: 'ios:3', label: '睡眠健康管理' },
    { id: 'ios:4', label: '调整作息' },
    { id: 'ios:5', label: '提升精力效能' },
    { id: 'ios:6', label: '心理与情绪平衡' }
  ],
  '华为': [
    { id: 'huawei:1', label: '快速入睡' },
    { id: 'huawei:2', label: '恢复精力' },
    { id: 'huawei:3', label: '告别失眠' },
    { id: 'huawei:4', label: '缓解焦虑' }
  ],
  '安卓其他': [
    { id: 'android:1', label: '快速入睡' },
    { id: 'android:2', label: '恢复精力' },
    { id: 'android:3', label: '告别失眠' },
    { id: 'android:4', label: '缓解焦虑' }
  ],
  '鸿蒙': [
    { id: 'ohos:1', label: '改善睡眠质量' },
    { id: 'ohos:2', label: '快速入睡' },
    { id: 'ohos:3', label: '缓解压力' },
    { id: 'ohos:4', label: '追踪睡眠状态' }
  ]
};

const OB_SUB_PAGE_POOL = [
  { id: '406', label: '406 · 梦话鼾声【当日新增非会】iOS24+ 98/48' },
  { id: '405', label: '405 · (实验组) 任务闹钟 华为&安卓24+' },
  { id: '404', label: '404 · (实验组) 任务闹钟 华为&安卓24-' },
  { id: '403', label: '403 · 梦话鼾声【当日新增非会】安卓24- 88/48' },
  { id: '401', label: '401 · 梦话鼾声【当日新增非会】安卓24+ 98/48' },
  { id: '400', label: '400 · 梦话鼾声【当日新增非会】鸿蒙24+ 98/48' },
  { id: '399', label: '399 · 梦话鼾声【当日新增非会】鸿蒙24- 88/48' }
];

const OB_CANCEL_POOL = [
  { id: '102', label: '102 · 通用一次挽留（包年降价）' },
  { id: '105', label: '105 · 快速入睡专属挽留弹窗' },
  { id: '108', label: '108 · 二次挽留（满减券）' },
  { id: '112', label: '112 · 鸿蒙专属挽留弹窗' }
];

const OB_SECOND_OB_POOL = [
  { id: '', label: '不配置二次OB' },
  { id: '501', label: '501 · 二次OB-低价包年挽回页' },
  { id: '502', label: '502 · 二次OB-7天挑战赛转化页' }
];

const OB_SENSOR_KEYS = [
  'strategy_test_group_huawei_name_1', 'strategy_test_group_huawei_name_2', 'strategy_test_group_huawei_name_3',
  'strategy_test_group_ios_name_1', 'strategy_test_group_ios_name_2', 'strategy_test_group_ios_name_3',
  'strategy_test_group_android_name_1', 'strategy_test_group_android_name_2', 'strategy_test_group_android_name_3'
];

function obGoalLabel(gid) {
  const keys = Object.keys(OB_PLATFORM_GOALS);
  for (let i = 0; i < keys.length; i++) {
    const plat = keys[i];
    const hit = OB_PLATFORM_GOALS[plat].find(function (g) { return g.id === gid; });
    if (hit) return plat + '·' + hit.label;
  }
  return gid;
}

let obCfgIdSeed = 416;
const OB_CONFIGS = [
  {
    id: 415,
    env: 'online',
    obType: '旧OB',
    name: '【当日新增非会】iOS 24+ 多目标定制示例',
    desc: '同一条OB配置内按问卷目标拆分子策略，未覆盖目标自动走不限目标（线上版）',
    users: ['新增用户'],
    platforms: ['ios'],
    channels: ['自然', '今日头条', '快手', '广点通'],
    ages: ['25-30', '31-40', '40-50', '50岁以上'],
    status: 'on',
    strategies: [
      {
        name: '线上通用兜底策略',
        desc: '未单独配置的目标自动命中此策略',
        goalMode: 'all',
        goalIds: [],
        isExp: '否',
        sensorKey: '',
        rate: 100,
        secondOb: '501',
        subPageId: '406',
        cancel1Id: '102',
        cancel2Id: '108',
        paySwitch: '先支付，后签约',
        expSecondOb: '',
        expSubPageId: '',
        expCancel1Id: '',
        expCancel2Id: '',
        expPaySwitch: '先支付，后签约'
      },
      {
        name: '助眠类目标专属策略（含AB）',
        desc: '快速入睡 + 告别失眠共用专属订阅页并做实验',
        goalMode: 'specific',
        goalIds: ['ios:1', 'ios:2'],
        isExp: '是',
        sensorKey: 'strategy_test_group_ios_name_1',
        rate: 100,
        secondOb: '501',
        subPageId: '406',
        cancel1Id: '105',
        cancel2Id: '108',
        paySwitch: '先支付，后签约',
        expSecondOb: '502',
        expSubPageId: '405',
        expCancel1Id: '105',
        expCancel2Id: '108',
        expPaySwitch: '先签约，后支付'
      }
    ]
  },
  {
    id: 414,
    env: 'online',
    obType: '旧OB',
    name: '（线上）任务闹钟 华为&安卓24+',
    desc: '多平台合配示例：同时选华为+安卓其他，策略内可按平台分组勾目标',
    users: ['新增用户'],
    platforms: ['华为', '安卓其他'],
    channels: ['自然', '今日头条', '快手', '广点通'],
    ages: ['25-30', '31-40', '40-50', '50岁以上'],
    status: 'on',
    strategies: [
      {
        name: '通用线上版（老策略兼容）',
        desc: '存量老策略默认不限目标，无需迁移',
        goalMode: 'all',
        goalIds: [],
        isExp: '否',
        sensorKey: '',
        rate: 100,
        secondOb: '',
        subPageId: '401',
        cancel1Id: '102',
        cancel2Id: '108',
        paySwitch: '先支付，后签约',
        expSecondOb: '',
        expSubPageId: '',
        expCancel1Id: '',
        expCancel2Id: '',
        expPaySwitch: '先支付，后签约'
      }
    ]
  },
  {
    id: 403,
    env: 'online',
    obType: '旧OB',
    name: '梦话鼾声【当日新增】鸿蒙 24+',
    desc: '鸿蒙独立问卷目标示例',
    users: ['新增用户'],
    platforms: ['鸿蒙'],
    channels: ['自然', '今日头条', '快手', '广点通'],
    ages: ['25-30', '31-40', '40-50', '50岁以上'],
    status: 'off',
    strategies: [
      {
        name: '鸿蒙改善睡眠专属',
        desc: '',
        goalMode: 'specific',
        goalIds: ['ohos:1', 'ohos:2'],
        isExp: '否',
        sensorKey: '',
        rate: 100,
        secondOb: '',
        subPageId: '400',
        cancel1Id: '112',
        cancel2Id: '108',
        paySwitch: '先支付，后签约',
        expSecondOb: '',
        expSubPageId: '',
        expCancel1Id: '',
        expCancel2Id: '',
        expPaySwitch: '先支付，后签约'
      }
    ]
  }
];

function obFiltered() {
  const st = UI.obStrategy;
  const f = st.filter;
  return OB_CONFIGS.filter(function (c) {
    if (c.env !== st.env) return false;
    if (f.obType && c.obType !== f.obType) return false;
    if (f.userType && c.users.indexOf(f.userType) < 0) return false;
    if (f.age && c.ages.indexOf(f.age) < 0) return false;
    if (f.status && c.status !== f.status) return false;
    if (f.id && String(c.id).indexOf(f.id.trim()) < 0) return false;
    if (f.name && c.name.toLowerCase().indexOf(f.name.trim().toLowerCase()) < 0) return false;
    if (f.platform && c.platforms.indexOf(f.platform) < 0) return false;
    if (f.channel && c.channels.indexOf(f.channel) < 0) return false;
    return true;
  });
}

function obGoalSummaryBadge(cfg) {
  const goalSet = [];
  let hasAll = false;
  (cfg.strategies || []).forEach(function (s) {
    if (s.goalMode === 'all' || !s.goalIds || !s.goalIds.length) hasAll = true;
    else s.goalIds.forEach(function (g) { if (goalSet.indexOf(g) < 0) goalSet.push(g); });
  });
  if (!goalSet.length) return '<span class="tag tag-gray">不限（线上通用）</span>';
  return '<div style="display:flex;flex-wrap:wrap;gap:4px">' +
    '<span class="tag tag-teal">已配 ' + goalSet.length + ' 个目标</span>' +
    (hasAll ? '<span class="tag tag-green">含线上兜底</span>' : '<span class="tag tag-orange">未配线上兜底</span>') +
  '</div>';
}

function obStrategyPageHTML() {
  const st = UI.obStrategy;
  const f = st.filter;
  const list = obFiltered();
  const rows = list.length ? list.map(function (c) {
    const statusTag = c.status === 'on'
      ? '<span class="tag tag-green">上线</span>'
      : '<span class="tag tag-gray">已下线</span>';
    const toggleBtn = c.status === 'on'
      ? '<button type="button" class="op-link danger" data-ob-toggle="' + c.id + '">下架</button>'
      : '<button type="button" class="op-link success" data-ob-toggle="' + c.id + '">上架</button>';
    return '<tr>' +
      '<td class="col-center"><b>' + c.id + '</b></td>' +
      '<td>' + esc(c.obType) + '</td>' +
      '<td><div>' + esc(c.name) + '</div>' + (c.desc ? '<div class="chg-title-sub">' + esc(c.desc) + '</div>' : '') + '</td>' +
      '<td>' + esc(c.users.join(' ')) + '</td>' +
      '<td>' + esc(c.platforms.join(' ')) + '</td>' +
      '<td>' + esc(c.channels.join(' ')) + '</td>' +
      '<td>' + esc(c.ages.join(' ')) + '</td>' +
      '<td>' + obGoalSummaryBadge(c) + '</td>' +
      '<td class="col-center">' + statusTag + '</td>' +
      '<td><div class="chg-ops">' +
        '<button type="button" class="btn sm" data-ob-view="' + c.id + '">查看策略</button>' +
        '<button type="button" class="op-link" data-ob-edit="' + c.id + '">修改</button>' +
        toggleBtn +
        '<button type="button" class="op-link" data-ob-copy="' + c.id + '">复制</button>' +
      '</div></td>' +
    '</tr>';
  }).join('') : '<tr><td colspan="10" style="text-align:center;color:#98a2b3;padding:36px 0">暂无符合条件的 OB 策略配置</td></tr>';

  return '<div class="page" id="obStrategyPage">' +
    '<div class="ob-env-tabs">' +
      '<button type="button" class="ob-env-btn' + (st.env === 'online' ? ' active' : '') + '" data-ob-env="online">正式</button>' +
      '<button type="button" class="ob-env-btn' + (st.env === 'test' ? ' active' : '') + '" data-ob-env="test">测试</button>' +
    '</div>' +
    '<div class="query-card">' +
      '<div class="q-item"><select class="sel" id="ob-f-type" style="width:110px"><option value="">全部OB</option><option value="旧OB"' + (f.obType === '旧OB' ? ' selected' : '') + '>旧OB</option><option value="二次OB"' + (f.obType === '二次OB' ? ' selected' : '') + '>二次OB</option></select></div>' +
      '<div class="q-item"><select class="sel" id="ob-f-user" style="width:115px"><option value="">选择用户</option>' + OB_USERS.map(function (u) { return '<option value="' + u + '"' + (f.userType === u ? ' selected' : '') + '>' + u + '</option>'; }).join('') + '</select></div>' +
      '<div class="q-item"><select class="sel" id="ob-f-age" style="width:115px"><option value="">选择年龄</option>' + OB_AGES.map(function (a) { return '<option value="' + a + '"' + (f.age === a ? ' selected' : '') + '>' + a + '</option>'; }).join('') + '</select></div>' +
      '<div class="q-item"><select class="sel" id="ob-f-status" style="width:115px"><option value="">选择上线状态</option><option value="on"' + (f.status === 'on' ? ' selected' : '') + '>上线</option><option value="off"' + (f.status === 'off' ? ' selected' : '') + '>已下线</option></select></div>' +
      '<div class="q-item"><input class="inp" id="ob-f-id" placeholder="ob配置ID" value="' + esc(f.id) + '" style="width:110px"></div>' +
      '<div class="q-item"><input class="inp" id="ob-f-name" placeholder="ob配置名称" value="' + esc(f.name) + '" style="width:160px"></div>' +
      '<div class="q-item"><select class="sel" id="ob-f-plat" style="width:115px"><option value="">选择平台</option>' + OB_PLATFORMS.map(function (p) { return '<option value="' + p + '"' + (f.platform === p ? ' selected' : '') + '>' + p + '</option>'; }).join('') + '</select></div>' +
      '<div class="q-item"><select class="sel" id="ob-f-chan" style="width:115px"><option value="">选择渠道</option>' + OB_CHANNELS.map(function (ch) { return '<option value="' + ch + '"' + (f.channel === ch ? ' selected' : '') + '>' + ch + '</option>'; }).join('') + '</select></div>' +
      '<div class="q-actions">' +
        '<button type="button" class="btn primary" id="obSearchBtn" data-ob-search="1">搜索</button>' +
        '<button type="button" class="btn" data-ob-reset="1">重置</button>' +
        '<button type="button" class="btn primary" id="obAddBtn" data-ob-add="1">＋ 添加</button>' +
      '</div>' +
    '</div>' +
    '<div class="card">' +
      '<div class="card-head"><div class="card-title"><span class="bar"></span>OB 策略配置列表 <span class="card-sub">共 ' + list.length + ' 条 · 同一条 OB 配置内支持按所选平台分组配置多个问卷目标策略（方案一）</span></div></div>' +
      '<div class="table-wrap"><table class="grid chg-table"><colgroup>' +
        '<col style="width:68px"><col style="width:68px"><col style="width:185px"><col style="width:82px"><col style="width:96px">' +
        '<col style="width:140px"><col style="width:140px"><col style="width:130px"><col style="width:72px"><col style="width:190px">' +
      '</colgroup>' +
      '<thead><tr><th class="col-center">ob配置ID</th><th>OB展示</th><th>ob配置名称</th><th>用户</th><th>平台</th><th>渠道</th><th>年龄</th><th>问卷目标</th><th class="col-center">上线状态</th><th>操作</th></tr></thead>' +
      '<tbody id="obTbody">' + rows + '</tbody></table></div>' +
    '</div>' +
  '</div>';
}

function bindObStrategyPage() {
  const root = $('#obStrategyPage');
  if (!root) return;
  root.addEventListener('click', function (e) {
    const envBtn = e.target.closest('[data-ob-env]');
    if (envBtn) { UI.obStrategy.env = envBtn.dataset.obEnv; renderPage(); return; }
    if (e.target.closest('[data-ob-search]')) {
      UI.obStrategy.filter = {
        obType: ($('#ob-f-type') || {}).value || '',
        userType: ($('#ob-f-user') || {}).value || '',
        age: ($('#ob-f-age') || {}).value || '',
        status: ($('#ob-f-status') || {}).value || '',
        id: ($('#ob-f-id') || {}).value || '',
        name: ($('#ob-f-name') || {}).value || '',
        platform: ($('#ob-f-plat') || {}).value || '',
        channel: ($('#ob-f-chan') || {}).value || ''
      };
      renderPage();
      toast('筛选完成，共 ' + obFiltered().length + ' 条', 'info');
      return;
    }
    if (e.target.closest('[data-ob-reset]')) {
      UI.obStrategy.filter = { obType: '', userType: '', age: '', status: '', id: '', name: '', platform: '', channel: '' };
      renderPage();
      return;
    }
    if (e.target.closest('[data-ob-add]')) { openObConfigModal(null); return; }
    const editBtn = e.target.closest('[data-ob-edit]');
    if (editBtn) { openObConfigModal(Number(editBtn.dataset.obEdit)); return; }
    const viewBtn = e.target.closest('[data-ob-view]');
    if (viewBtn) { openObViewStrategiesModal(Number(viewBtn.dataset.obView)); return; }
    const copyBtn = e.target.closest('[data-ob-copy]');
    if (copyBtn) {
      const src = OB_CONFIGS.find(function (x) { return x.id === Number(copyBtn.dataset.obCopy); });
      if (src) {
        const clone = JSON.parse(JSON.stringify(src));
        clone.id = obCfgIdSeed++;
        clone.name = src.name + '（副本）';
        clone.status = 'off';
        OB_CONFIGS.unshift(clone);
        renderPage();
        toast('已复制为 OB 配置 ID ' + clone.id);
      }
      return;
    }
    const togBtn = e.target.closest('[data-ob-toggle]');
    if (togBtn) {
      const target = OB_CONFIGS.find(function (x) { return x.id === Number(togBtn.dataset.obToggle); });
      if (target) {
        target.status = target.status === 'on' ? 'off' : 'on';
        renderPage();
        toast('OB 配置 ID ' + target.id + ' 已' + (target.status === 'on' ? '上架' : '下架'));
      }
    }
  });
}

function obRenderSubStrategyRows(strategies, readonly) {
  if (!strategies.length) {
    return '<tr><td colspan="7" style="text-align:center;color:#98a2b3;padding:20px">暂未添加策略，请点击上方「＋ 添加策略」</td></tr>';
  }
  return strategies.map(function (s, idx) {
    const goalHTML = (s.goalMode === 'all' || !s.goalIds || !s.goalIds.length)
      ? '<span class="tag tag-gray">不限目标（线上版）</span>'
      : '<div style="display:flex;flex-wrap:wrap;gap:4px">' + s.goalIds.map(function (g) {
          return '<span class="tag tag-teal">' + esc(obGoalLabel(g)) + '</span>';
        }).join('') + '</div>';
    const subTxt = s.isExp === '是'
      ? ('线上:' + esc(s.subPageId || '-') + ' / 实验:' + esc(s.expSubPageId || '-'))
      : esc(s.subPageId || '-');
    const cancelTxt = '1次:' + esc(s.cancel1Id || '-') + ' / 2次:' + esc(s.cancel2Id || '-');
    return '<tr>' +
      '<td>' + goalHTML + '</td>' +
      '<td><b>' + esc(s.name) + '</b>' + (s.desc ? '<div class="chg-title-sub">' + esc(s.desc) + '</div>' : '') + '</td>' +
      '<td>' + (s.isExp === '是' ? '<span class="tag tag-blue">是</span>' : '<span class="tag tag-gray">否</span>') + '</td>' +
      '<td>' + esc(s.rate) + '%</td>' +
      '<td>' + subTxt + '</td>' +
      '<td>' + cancelTxt + '</td>' +
      '<td>' + (readonly ? '<span style="color:#98a2b3">只读</span>' :
        '<div class="chg-ops"><button type="button" class="op-link" data-ob-sub-edit="' + idx + '">编辑</button>' +
        '<button type="button" class="op-link danger" data-ob-sub-del="' + idx + '">删除</button></div>') +
      '</td>' +
    '</tr>';
  }).join('');
}

function openObViewStrategiesModal(id) {
  const item = OB_CONFIGS.find(function (c) { return c.id === id; });
  if (!item) return;
  openModal({
    title: '查看策略 · ' + item.name + '（ID ' + item.id + '）',
    wide: true,
    ctx: { type: 'obView', id: item.id },
    body: '<div style="margin:10px 0 12px;font-size:12.5px;color:#4a5563">平台：<b>' + esc(item.platforms.join('、')) + '</b> ｜ 用户：' + esc(item.users.join('、')) + ' ｜ 年龄：' + esc(item.ages.join('、')) + '</div>' +
      '<table class="ob-sub-table"><thead><tr><th style="width:220px">适用目标</th><th>策略名称</th><th style="width:68px">实验</th><th style="width:72px">流量</th><th style="width:130px">订阅页ID</th><th style="width:130px">挽留页ID</th><th style="width:64px">状态</th></tr></thead>' +
      '<tbody>' + obRenderSubStrategyRows(item.strategies || [], true) + '</tbody></table>',
    footer: '<button type="button" class="btn primary" data-act="modal-close">关闭</button>'
  });
}

function openObConfigModal(id) {
  const existing = id ? OB_CONFIGS.find(function (c) { return c.id === id; }) : null;
  const state = existing ? JSON.parse(JSON.stringify(existing)) : {
    id: null,
    env: UI.obStrategy.env,
    obType: '旧OB',
    name: '',
    desc: '',
    users: ['新增用户'],
    platforms: ['ios'],
    channels: ['自然', '今日头条', '快手', '广点通'],
    ages: ['25-30', '31-40', '40-50', '50岁以上'],
    status: 'off',
    strategies: []
  };

  // 子视图状态：null 表示在「图四：OB配置主表单」，否则为 { idx: number|null, draft: {...} } 表示在「图五/图六：添加策略」
  let subView = null;

  function calcUsedRate(goalKey, excludeIdx) {
    let sum = 0;
    state.strategies.forEach(function (s, i) {
      if (i === excludeIdx) return;
      if (goalKey === '__ALL__') {
        if (s.goalMode === 'all' || !s.goalIds || !s.goalIds.length) sum += Number(s.rate) || 0;
      } else {
        if (s.goalMode === 'specific' && (s.goalIds || []).indexOf(goalKey) >= 0) sum += Number(s.rate) || 0;
      }
    });
    return sum;
  }

  function checkRowHTML(field, label, options, selected) {
    const allChecked = selected.length === options.length;
    return '<div class="form-item" data-field="ob_' + field + '"><label class="label req">' + label + '</label><div class="ctrl"><div class="cmp-check-wrap">' +
      '<label class="cmp-check-item"><input type="checkbox" data-ob-all="' + field + '"' + (allChecked ? ' checked' : '') + '> 全选</label>' +
      options.map(function (opt) {
        return '<label class="cmp-check-item"><input type="checkbox" data-ob-chk="' + field + '" value="' + esc(opt) + '"' + (selected.indexOf(opt) >= 0 ? ' checked' : '') + '> ' + esc(opt) + '</label>';
      }).join('') +
    '</div></div></div>';
  }

  function renderMainForm() {
    return '<div class="form" id="obMainForm">' +
      '<div class="form-item"><label class="label req">ob配置名称</label><div class="ctrl"><input class="inp" id="ob-m-name" placeholder="请输入" value="' + esc(state.name) + '"></div></div>' +
      '<div class="form-item"><label class="label">详情描述</label><div class="ctrl"><textarea class="inp" id="ob-m-desc" rows="2" placeholder="请输入" style="height:auto;padding:8px 10px">' + esc(state.desc) + '</textarea></div></div>' +
      '<div class="form-item"><label class="label">选择ob</label><div class="ctrl"><div class="radio-group">' +
        ['旧OB', '二次OB'].map(function (o) { return '<label class="radio"><input type="radio" name="ob-m-type" value="' + o + '"' + (state.obType === o ? ' checked' : '') + '> ' + o + '</label>'; }).join('') +
      '</div></div></div>' +
      '<div class="form-item"><label class="label req">环境</label><div class="ctrl"><div class="radio-group">' +
        '<label class="radio"><input type="radio" name="ob-m-env" value="online"' + (state.env === 'online' ? ' checked' : '') + '> 线上</label>' +
        '<label class="radio"><input type="radio" name="ob-m-env" value="test"' + (state.env === 'test' ? ' checked' : '') + '> 测试</label>' +
      '</div></div></div>' +
      checkRowHTML('users', '用户', OB_USERS, state.users) +
      checkRowHTML('platforms', '平台', OB_PLATFORMS, state.platforms) +
      checkRowHTML('channels', '渠道', OB_CHANNELS, state.channels) +
      checkRowHTML('ages', '年龄', OB_AGES, state.ages) +
      '<div class="form-item"><label class="label req">状态</label><div class="ctrl"><div class="radio-group">' +
        '<label class="radio"><input type="radio" name="ob-m-status" value="off"' + (state.status === 'off' ? ' checked' : '') + '> 下线</label>' +
        '<label class="radio"><input type="radio" name="ob-m-status" value="on"' + (state.status === 'on' ? ' checked' : '') + '> 上线</label>' +
      '</div></div></div>' +
      '<div class="form-item" data-field="obStrategies"><label class="label req">策略</label><div class="ctrl">' +
        '<div><button type="button" class="btn primary sm" id="obAddSubBtn" data-ob-sub-add="1">＋ 添加策略</button>' +
        '<span class="hint" style="margin-left:10px">可在同一配置内按所选平台分组配置多个目标策略；未配目标自动走「不限目标（线上版）」</span></div>' +
        '<table class="ob-sub-table"><thead><tr><th style="width:200px">适用目标</th><th>策略名称</th><th style="width:60px">实验</th><th style="width:64px">流量</th><th style="width:120px">订阅页ID</th><th style="width:120px">挽留页ID</th><th style="width:88px">操作</th></tr></thead>' +
        '<tbody>' + obRenderSubStrategyRows(state.strategies, false) + '</tbody></table>' +
      '</div></div>' +
    '</div>';
  }

  function obSelectHTML(pool, val, idAttr, placeholder) {
    return '<select class="sel" id="' + idAttr + '">' +
      (placeholder ? '<option value="">' + esc(placeholder) + '</option>' : '') +
      pool.map(function (o) { return '<option value="' + esc(o.id) + '"' + (String(val) === o.id ? ' selected' : '') + '>' + esc(o.label) + '</option>'; }).join('') +
    '</select>';
  }

  function renderSubForm() {
    const d = subView.draft;
    const isExp = d.isExp === '是';
    const allUsed = calcUsedRate('__ALL__', subView.idx);
    const goalGroupsHTML = state.platforms.map(function (plat) {
      const goals = OB_PLATFORM_GOALS[plat] || [];
      return '<div class="ob-goal-group">' +
        '<div class="ob-goal-group-head"><span>' + esc(plat) + ' 问卷目标</span><span style="font-size:11px;font-weight:400;color:#8a94a3">按平台独立匹配，不串台</span></div>' +
        '<div class="ob-goal-chips">' +
          goals.map(function (g) {
            const used = calcUsedRate(g.id, subView.idx);
            const checked = (d.goalIds || []).indexOf(g.id) >= 0;
            const full = used >= 100 && !checked;
            return '<label class="ob-goal-chk' + (full ? ' full' : '') + '">' +
              '<input type="checkbox" data-sub-goal="' + esc(g.id) + '"' + (checked ? ' checked' : '') + (full ? ' disabled' : '') + '> ' + esc(g.label) +
              (used > 0 ? '<span class="full-tag">已占' + used + '%</span>' : '') +
            '</label>';
          }).join('') +
        '</div>' +
      '</div>';
    }).join('');

    const groupBlock = function (prefix, title, vals) {
      return '<div class="ob-exp-box">' +
        (title ? '<div class="ob-exp-title">' + title + '</div>' : '') +
        '<div class="form-item"><label class="label">选择二次OB</label><div class="ctrl">' + obSelectHTML(OB_SECOND_OB_POOL, vals.secondOb, prefix + '-secondOb', '') + '</div></div>' +
        '<div class="form-item"><label class="label req">订阅页配置id</label><div class="ctrl">' + obSelectHTML(OB_SUB_PAGE_POOL, vals.subPageId, prefix + '-subPageId', '请选择订阅页配置id') + '</div></div>' +
        '<div class="form-item"><label class="label req">挽留页配置id(第1次)</label><div class="ctrl">' + obSelectHTML(OB_CANCEL_POOL, vals.cancel1Id, prefix + '-cancel1Id', '请选择第1次挽留页') + '</div></div>' +
        '<div class="form-item"><label class="label req">挽留页配置id(第2次)</label><div class="ctrl">' + obSelectHTML(OB_CANCEL_POOL, vals.cancel2Id, prefix + '-cancel2Id', '请选择第2次挽留页') + '</div></div>' +
        '<div class="form-item"><label class="label">支付方式切换</label><div class="ctrl"><div class="radio-group">' +
          ['先支付，后签约', '先签约，后支付'].map(function (pw) {
            return '<label class="radio"><input type="radio" name="' + prefix + '-pay" value="' + pw + '"' + (vals.paySwitch === pw ? ' checked' : '') + '> ' + pw + '</label>';
          }).join('') +
        '</div></div></div>' +
      '</div>';
    };

    return '<div class="ob-sub-nav">' +
        '<span>当前正在编辑策略（所属平台：<b>' + esc(state.platforms.join('、')) + '</b>）</span>' +
        '<button type="button" class="btn sm" data-ob-sub-back="1">← 返回 OB 配置</button>' +
      '</div>' +
      '<div class="form" id="obSubForm">' +
        '<div class="form-item"><label class="label req">策略名称</label><div class="ctrl"><input class="inp" id="sub-name" placeholder="请输入" value="' + esc(d.name) + '"></div></div>' +
        '<div class="form-item"><label class="label">详情描述</label><div class="ctrl"><textarea class="inp" id="sub-desc" rows="2" placeholder="请输入" style="height:auto;padding:8px 10px">' + esc(d.desc) + '</textarea></div></div>' +
        '<div class="form-item" data-field="subGoal"><label class="label req">适用目标</label><div class="ctrl">' +
          '<div class="radio-group">' +
            '<label class="radio"><input type="radio" name="sub-goal-mode" value="all"' + (d.goalMode === 'all' ? ' checked' : '') + '> 不限目标（线上通用版' + (allUsed > 0 ? ' · 已占' + allUsed + '%' : '') + '）</label>' +
            '<label class="radio"><input type="radio" name="sub-goal-mode" value="specific"' + (d.goalMode === 'specific' ? ' checked' : '') + '> 指定问卷目标（按平台分组多选）</label>' +
          '</div>' +
          (d.goalMode === 'specific' ? '<div class="ob-goal-groups" style="margin-top:6px">' + goalGroupsHTML + '</div>' : '') +
          '<div class="chg-rule-preview">匹配顺序：精确命中「用户平台 + 所选目标」→ 未配置的目标降级走「不限目标（线上通用版）」→ 均未命中走系统兜底。</div>' +
        '</div></div>' +
        '<div class="form-item" data-field="subExp"><label class="label req">是否实验</label><div class="ctrl"><div class="radio-group">' +
          '<label class="radio"><input type="radio" name="sub-exp" value="是"' + (isExp ? ' checked' : '') + '> 是</label>' +
          '<label class="radio"><input type="radio" name="sub-exp" value="否"' + (!isExp ? ' checked' : '') + '> 否</label>' +
        '</div></div></div>' +
        (isExp ? '<div class="form-item"><label class="label req">神策key值</label><div class="ctrl"><div class="ob-sensor-grid">' +
          OB_SENSOR_KEYS.map(function (sk) {
            return '<label class="radio" style="font-size:12px"><input type="radio" name="sub-sensor" value="' + sk + '"' + (d.sensorKey === sk ? ' checked' : '') + '> ' + sk + '</label>';
          }).join('') +
        '</div></div></div>' : '') +
        '<div class="form-item"><label class="label req">流量比例</label><div class="ctrl"><div class="chg-inline">' +
          '<input class="inp" type="number" min="1" max="100" id="sub-rate" value="' + esc(d.rate) + '" style="width:140px"><span>%</span>' +
          '<span class="hint">同一目标下的多条策略流量比例合计不超过 100%</span>' +
        '</div></div></div>' +
        (isExp
          ? groupBlock('sub-on', '线上组配置', { secondOb: d.secondOb, subPageId: d.subPageId, cancel1Id: d.cancel1Id, cancel2Id: d.cancel2Id, paySwitch: d.paySwitch }) +
            groupBlock('sub-ex', '实验组配置', { secondOb: d.expSecondOb, subPageId: d.expSubPageId, cancel1Id: d.expCancel1Id, cancel2Id: d.expCancel2Id, paySwitch: d.expPaySwitch })
          : groupBlock('sub-on', '', { secondOb: d.secondOb, subPageId: d.subPageId, cancel1Id: d.cancel1Id, cancel2Id: d.cancel2Id, paySwitch: d.paySwitch })) +
      '</div>';
  }

  function syncMainFromDom() {
    const n = $('#ob-m-name'); if (!n) return;
    state.name = n.value;
    state.desc = ($('#ob-m-desc') || {}).value || '';
    state.obType = ($('#obMainForm input[name="ob-m-type"]:checked') || {}).value || state.obType;
    state.env = ($('#obMainForm input[name="ob-m-env"]:checked') || {}).value || state.env;
    state.status = ($('#obMainForm input[name="ob-m-status"]:checked') || {}).value || state.status;
  }

  function syncSubFromDom() {
    if (!subView) return;
    const d = subView.draft;
    const n = $('#sub-name'); if (!n) return;
    d.name = n.value;
    d.desc = ($('#sub-desc') || {}).value || '';
    d.goalMode = ($('#obSubForm input[name="sub-goal-mode"]:checked') || {}).value || d.goalMode;
    d.isExp = ($('#obSubForm input[name="sub-exp"]:checked') || {}).value || d.isExp;
    const sk = $('#obSubForm input[name="sub-sensor"]:checked');
    if (sk) d.sensorKey = sk.value;
    d.rate = Number(($('#sub-rate') || {}).value) || 0;
    d.secondOb = ($('#sub-on-secondOb') || {}).value || '';
    d.subPageId = ($('#sub-on-subPageId') || {}).value || '';
    d.cancel1Id = ($('#sub-on-cancel1Id') || {}).value || '';
    d.cancel2Id = ($('#sub-on-cancel2Id') || {}).value || '';
    d.paySwitch = ($('#obSubForm input[name="sub-on-pay"]:checked') || {}).value || '先支付，后签约';
    if (d.isExp === '是') {
      d.expSecondOb = ($('#sub-ex-secondOb') || {}).value || '';
      d.expSubPageId = ($('#sub-ex-subPageId') || {}).value || '';
      d.expCancel1Id = ($('#sub-ex-cancel1Id') || {}).value || '';
      d.expCancel2Id = ($('#sub-ex-cancel2Id') || {}).value || '';
      d.expPaySwitch = ($('#obSubForm input[name="sub-ex-pay"]:checked') || {}).value || '先支付，后签约';
    }
  }

  function redrawModal() {
    const titleEl = $('.modal-title');
    if (titleEl) {
      titleEl.textContent = subView
        ? (subView.idx == null ? '添加策略' : '编辑策略')
        : (existing ? '修改 OB 策略配置 · ID ' + existing.id : '添加 OB 策略配置');
    }
    const bodyEl = $('#obModalBody');
    const footEl = $('.modal-foot');
    UI.modal.type = subView ? 'obSubStrategy' : 'obConfig';
    if (bodyEl) bodyEl.innerHTML = subView ? renderSubForm() : renderMainForm();
    if (footEl) {
      footEl.innerHTML = subView
        ? '<button type="button" class="btn" data-ob-sub-back="1">取消</button><button type="button" class="btn primary" id="obSubSaveBtn">保存策略</button>'
        : '<button type="button" class="btn" data-act="modal-close">取消</button><button type="button" class="btn primary" id="obMainSaveBtn">保存</button>';
    }
    bindModalInner();
    renderReviewNotes();
  }

  function bindModalInner() {
    const bodyEl = $('#obModalBody');
    if (!bodyEl) return;
    if (!subView) {
      bodyEl.onchange = function (e) {
        syncMainFromDom();
        UI.modal.dirty = true;
        const allChk = e.target.closest('[data-ob-all]');
        if (allChk) {
          const field = allChk.dataset.obAll;
          const pool = field === 'users' ? OB_USERS : field === 'platforms' ? OB_PLATFORMS : field === 'channels' ? OB_CHANNELS : OB_AGES;
          state[field] = allChk.checked ? pool.slice() : [];
          if (field === 'platforms' && !allChk.checked) {
            state.strategies.forEach(function (s) { if (s.goalMode === 'specific') s.goalIds = []; });
          }
          redrawModal();
          return;
        }
        const chk = e.target.closest('[data-ob-chk]');
        if (chk) {
          const field = chk.dataset.obChk;
          const val = chk.value;
          const pos = state[field].indexOf(val);
          if (chk.checked && pos < 0) state[field].push(val);
          if (!chk.checked && pos >= 0) {
            state[field].splice(pos, 1);
            // 取消平台时同步清理下方策略中属于该平台的目标，避免脏引用
            if (field === 'platforms') {
              const removedIds = (OB_PLATFORM_GOALS[val] || []).map(function (g) { return g.id; });
              let cleaned = 0;
              state.strategies.forEach(function (s) {
                if (s.goalMode === 'specific' && s.goalIds) {
                  const before = s.goalIds.length;
                  s.goalIds = s.goalIds.filter(function (gid) { return removedIds.indexOf(gid) < 0; });
                  cleaned += (before - s.goalIds.length);
                }
              });
              if (cleaned > 0) toast('已取消平台「' + val + '」，并同步清理策略中关联该平台的 ' + cleaned + ' 个目标', 'info');
            }
          }
          redrawModal();
        }
      };
      bodyEl.onclick = function (e) {
        if (e.target.closest('[data-ob-sub-add]')) {
          syncMainFromDom();
          if (!state.platforms.length) { toast('请先至少勾选一个平台，再添加策略', 'error'); return; }
          subView = {
            idx: null,
            draft: {
              name: '', desc: '', goalMode: 'specific', goalIds: [], isExp: '否',
              sensorKey: OB_SENSOR_KEYS[0], rate: 100,
              secondOb: '', subPageId: '', cancel1Id: '', cancel2Id: '', paySwitch: '先支付，后签约',
              expSecondOb: '', expSubPageId: '', expCancel1Id: '', expCancel2Id: '', expPaySwitch: '先支付，后签约'
            }
          };
          redrawModal();
          return;
        }
        const eBtn = e.target.closest('[data-ob-sub-edit]');
        if (eBtn) {
          syncMainFromDom();
          const idx = Number(eBtn.dataset.obSubEdit);
          subView = { idx: idx, draft: JSON.parse(JSON.stringify(state.strategies[idx])) };
          redrawModal();
          return;
        }
        const dBtn = e.target.closest('[data-ob-sub-del]');
        if (dBtn) {
          syncMainFromDom();
          state.strategies.splice(Number(dBtn.dataset.obSubDel), 1);
          UI.modal.dirty = true;
          redrawModal();
        }
      };
      const saveMain = $('#obMainSaveBtn');
      if (saveMain) saveMain.onclick = function () {
        syncMainFromDom();
        if (!state.name.trim()) { toast('请输入 ob配置名称', 'error'); return; }
        if (!state.users.length || !state.platforms.length || !state.channels.length || !state.ages.length) {
          toast('请完整勾选用户、平台、渠道和年龄', 'error'); return;
        }
        if (!state.strategies.length) { toast('请至少添加一条策略', 'error'); return; }
        if (existing) {
          Object.assign(existing, state);
          closeModal();
          renderPage();
          toast('已保存 OB 策略配置（ID ' + existing.id + '）');
        } else {
          state.id = obCfgIdSeed++;
          OB_CONFIGS.unshift(state);
          closeModal();
          UI.obStrategy.env = state.env;
          renderPage();
          toast('新增成功（OB 配置 ID ' + state.id + '）');
        }
      };
    } else {
      bodyEl.onchange = function (e) {
        syncSubFromDom();
        UI.modal.dirty = true;
        if (e.target.name === 'sub-goal-mode' || e.target.name === 'sub-exp') {
          redrawModal();
          return;
        }
        const gChk = e.target.closest('[data-sub-goal]');
        if (gChk) {
          const gid = gChk.dataset.subGoal;
          const arr = subView.draft.goalIds || (subView.draft.goalIds = []);
          const pos = arr.indexOf(gid);
          if (gChk.checked && pos < 0) arr.push(gid);
          if (!gChk.checked && pos >= 0) arr.splice(pos, 1);
        }
      };
      bodyEl.onclick = function (e) {
        if (e.target.closest('[data-ob-sub-back]')) { subView = null; redrawModal(); }
      };
      const backBtn = $('.modal-foot [data-ob-sub-back]');
      if (backBtn) backBtn.onclick = function () { subView = null; redrawModal(); };
      const saveSub = $('#obSubSaveBtn');
      if (saveSub) saveSub.onclick = function () {
        syncSubFromDom();
        const d = subView.draft;
        if (!d.name.trim()) { toast('请输入策略名称', 'error'); return; }
        if (d.goalMode === 'specific' && (!d.goalIds || !d.goalIds.length)) {
          toast('请至少勾选一个问卷目标，或切换为「不限目标（线上通用版）」', 'error'); return;
        }
        if (!(d.rate >= 1 && d.rate <= 100)) { toast('请输入 1-100 的流量比例整数', 'error'); return; }
        if (!d.subPageId || !d.cancel1Id || !d.cancel2Id) { toast('请选择线上组订阅页及第1/2次挽留页配置id', 'error'); return; }
        if (d.isExp === '是' && (!d.sensorKey || !d.expSubPageId || !d.expCancel1Id || !d.expCancel2Id)) {
          toast('实验组请选择神策key值、实验订阅页及第1/2次挽留页配置id', 'error'); return;
        }
        // 校验同一目标下流量比例合计 <= 100%
        if (d.goalMode === 'all') {
          if (calcUsedRate('__ALL__', subView.idx) + d.rate > 100) {
            toast('「不限目标（线上通用版）」下的策略流量比例总和超过 100%', 'error'); return;
          }
          d.goalIds = [];
        } else {
          for (let i = 0; i < d.goalIds.length; i++) {
            const gid = d.goalIds[i];
            if (calcUsedRate(gid, subView.idx) + d.rate > 100) {
              toast('目标「' + obGoalLabel(gid) + '」的流量比例总和超过 100%，请调整', 'error'); return;
            }
          }
        }
        if (subView.idx == null) state.strategies.push(d);
        else state.strategies[subView.idx] = d;
        subView = null;
        UI.modal.dirty = true;
        redrawModal();
        toast('已暂存策略，点击底部「保存」生效');
      };
    }
  }

  openModal({
    title: existing ? '修改 OB 策略配置 · ID ' + existing.id : '添加 OB 策略配置',
    wide: true,
    ctx: { type: 'obConfig', id: state.id, dirty: false },
    body: '<div id="obModalBody"></div>',
    footer: '<button type="button" class="btn" data-act="modal-close">取消</button><button type="button" class="btn primary" id="obMainSaveBtn">保存</button>',
    onMount: function () { redrawModal(); }
  });
}

/* =========================================================
   运营配置 · 资源位配置 · 广告配置（全天兜底 + 定时生效 + 四维交集防重叠）
   ========================================================= */
const AD_SLOTS = ['全屏弹窗', '底部条', '首页中间Banner', '订阅中心'];
const AD_PLATFORMS = ['iOS', '华为', '鸿蒙', '安卓其他'];
const AD_AUDIENCES = ['新增用户', '沉默用户', '活跃非会员', '会员'];

const AD_CFG_UI = {
  filterKw: '',
  filterSlot: '',
  filterPlat: '',
  filterStatus: '',
  nextId: 10680,
  list: [
    {
      id: 10669,
      title: '全屏通用合规版（全天兜底）',
      slot: '全屏弹窗',
      platforms: ['iOS', '华为', '鸿蒙', '安卓其他'],
      audiences: ['新增用户', '沉默用户'],
      mode: 'fallback',
      startTime: '',
      endTime: '',
      status: '已上架',
      updatedAt: '2026-12-17 10:12:00'
    },
    {
      id: 10674,
      title: '华为&安卓夜间激进全屏',
      slot: '全屏弹窗',
      platforms: ['华为', '安卓其他'],
      audiences: ['新增用户'],
      mode: 'scheduled',
      startTime: '20:00',
      endTime: '08:00',
      status: '已上架',
      updatedAt: '2026-12-17 11:05:00'
    },
    {
      id: 10675,
      title: '华为白班活动全屏（测试重叠示例）',
      slot: '全屏弹窗',
      platforms: ['华为'],
      audiences: ['新增用户'],
      mode: 'scheduled',
      startTime: '08:00',
      endTime: '20:00',
      status: '已上架',
      updatedAt: '2026-12-17 11:20:00'
    },
    {
      id: 10676,
      title: '底部条合规兜底版',
      slot: '底部条',
      platforms: ['iOS', '华为', '鸿蒙', '安卓其他'],
      audiences: ['新增用户', '沉默用户', '活跃非会员'],
      mode: 'fallback',
      startTime: '',
      endTime: '',
      status: '已上架',
      updatedAt: '2026-12-17 12:00:00'
    },
    {
      id: 10677,
      title: '鸿蒙午间全屏草稿（下架态不拦）',
      slot: '全屏弹窗',
      platforms: ['鸿蒙'],
      audiences: ['沉默用户'],
      mode: 'scheduled',
      startTime: '12:00',
      endTime: '14:00',
      status: '已下架',
      updatedAt: '2026-12-17 13:30:00'
    }
  ]
};

function adTimeToMins(t) {
  if (!t || !/^\d{2}:\d{2}$/.test(t)) return null;
  const p = t.split(':');
  return Number(p[0]) * 60 + Number(p[1]);
}
function adTimeSegments(startStr, endStr) {
  const s = adTimeToMins(startStr);
  const e = adTimeToMins(endStr);
  if (s === null || e === null || s === e) return [];
  if (s < e) return [[s, e]];
  return [[s, 1440], [0, e]]; // 跨午夜拆成两段 [s, 24:00) 和 [00:00, e)
}
function adMinsToStr(m) {
  const hh = String(Math.floor(m / 60)).padStart(2, '0');
  const mm = String(m % 60).padStart(2, '0');
  return hh + ':' + mm;
}
function adFindTimeOverlap(s1, e1, s2, e2) {
  const seg1 = adTimeSegments(s1, e1);
  const seg2 = adTimeSegments(s2, e2);
  for (let i = 0; i < seg1.length; i++) {
    for (let j = 0; j < seg2.length; j++) {
      const lo = Math.max(seg1[i][0], seg2[j][0]);
      const hi = Math.min(seg1[i][1], seg2[j][1]);
      if (lo < hi) return adMinsToStr(lo) + ' ~ ' + adMinsToStr(hi);
    }
  }
  return null;
}
function checkAdConfigOverlap(candidate) {
  if (candidate.status !== '已上架') return null; // 草稿/已下架不拦截
  for (let i = 0; i < AD_CFG_UI.list.length; i++) {
    const other = AD_CFG_UI.list[i];
    if (other.id === candidate.id || other.status !== '已上架') continue;
    if (other.slot !== candidate.slot) continue;
    if (other.mode !== candidate.mode) continue; // 定时 vs 兜底不冲突（定时 > 兜底）
    const platInter = candidate.platforms.filter(function (p) { return other.platforms.indexOf(p) >= 0; });
    if (!platInter.length) continue;
    const audInter = candidate.audiences.filter(function (a) { return other.audiences.indexOf(a) >= 0; });
    if (!audInter.length) continue;
    if (candidate.mode === 'fallback') {
      return '与已上架全天兜底 #' + other.id + '（' + other.title + '）在「' + candidate.slot + ' / ' + platInter.join('、') + ' / ' + audInter.join('、') + '」存在兜底交集，同维度最多允许 1 条上架兜底';
    }
    const overlapRange = adFindTimeOverlap(candidate.startTime, candidate.endTime, other.startTime, other.endTime);
    if (overlapRange) {
      return '与已上架配置 #' + other.id + '（' + other.title + '）在「' + candidate.slot + ' / ' + platInter.join('、') + ' / ' + audInter.join('、') + '」于 ' + overlapRange + ' 存在时间重叠，不可保存';
    }
  }
  return null;
}

function adConfigFiltered() {
  return AD_CFG_UI.list.filter(function (r) {
    if (AD_CFG_UI.filterKw) {
      const kw = AD_CFG_UI.filterKw.trim().toLowerCase();
      if (String(r.id).indexOf(kw) < 0 && r.title.toLowerCase().indexOf(kw) < 0) return false;
    }
    if (AD_CFG_UI.filterSlot && r.slot !== AD_CFG_UI.filterSlot) return false;
    if (AD_CFG_UI.filterPlat && r.platforms.indexOf(AD_CFG_UI.filterPlat) < 0) return false;
    if (AD_CFG_UI.filterStatus && r.status !== AD_CFG_UI.filterStatus) return false;
    return true;
  });
}

function adConfigPageHTML() {
  const rows = adConfigFiltered();
  const tbody = rows.length ? rows.map(function (r) {
    const modeHtml = r.mode === 'fallback'
      ? '<span class="tag tag-blue">全天兜底</span><div class="chg-title-sub">未命中定时配置时自动生效</div>'
      : '<span class="tag tag-green">定时生效</span> <b style="color:#0f172a;font-size:12.5px">' + esc(r.startTime) + ' ~ ' + esc(r.endTime) + '</b>' +
        (adTimeToMins(r.startTime) > adTimeToMins(r.endTime) ? '<div class="chg-title-sub">跨午夜（次日 ' + esc(r.endTime) + ' 结束）</div>' : '');
    const stTag = r.status === '已上架' ? '<span class="tag tag-green">已上架</span>' : '<span class="tag tag-gray">已下架</span>';
    return '<tr>' +
      '<td class="col-center"><b>' + r.id + '</b></td>' +
      '<td><div style="font-weight:500;color:#1e293b">' + esc(r.title) + '</div><div class="chg-title-sub">更新于 ' + esc(r.updatedAt) + '</div></td>' +
      '<td><span class="tag tag-gray">' + esc(r.slot) + '</span></td>' +
      '<td><div class="chg-sku-list">' + r.platforms.map(function (p) { return '<span class="chg-sku-tag">' + esc(p) + '</span>'; }).join('') + '</div></td>' +
      '<td><div class="chg-sku-list">' + r.audiences.map(function (a) { return '<span class="chg-sku-tag">' + esc(a) + '</span>'; }).join('') + '</div></td>' +
      '<td>' + modeHtml + '</td>' +
      '<td class="col-center">' + stTag + '</td>' +
      '<td><div class="chg-ops">' +
        '<button type="button" class="op-link" data-ad-edit="' + r.id + '">编辑</button>' +
        '<button type="button" class="op-link" data-ad-toggle="' + r.id + '">' + (r.status === '已上架' ? '下架' : '上架') + '</button>' +
        '<button type="button" class="op-link danger" data-ad-del="' + r.id + '">删除</button>' +
      '</div></td>' +
    '</tr>';
  }).join('') : '<tr><td colspan="8" style="text-align:center;color:#98a2b3;padding:36px 0">暂无匹配的广告配置</td></tr>';

  return '<div class="page" id="adConfigPage">' +
    '<div class="branch-tip" style="margin:0 0 12px"><b>生效与防冲突规则（原「合规控制」已收口至本页）：</b>' +
      '<span>每条配置可选「全天兜底」（建议放合规版）或「定时生效」（填生效时间~结束时间），下发优先级：<b>定时生效 ＞ 全天兜底</b>。已上架配置按「资源位 + 平台交集 + 人群交集 + 时间重叠」强校验，存在交集不可保存或上架（首尾相接不算重叠）。</span>' +
    '</div>' +
    '<div class="query-card">' +
      '<div class="q-item"><label>配置ID/标题</label><input type="text" class="inp" id="ad-f-kw" placeholder="请输入ID或标题" value="' + esc(AD_CFG_UI.filterKw) + '" style="width:170px"></div>' +
      '<div class="q-item"><label>资源位</label><select class="sel" id="ad-f-slot" style="width:140px"><option value="">全部资源位</option>' +
        AD_SLOTS.map(function (s) { return '<option value="' + esc(s) + '"' + (AD_CFG_UI.filterSlot === s ? ' selected' : '') + '>' + esc(s) + '</option>'; }).join('') +
      '</select></div>' +
      '<div class="q-item"><label>平台</label><select class="sel" id="ad-f-plat" style="width:120px"><option value="">全部平台</option>' +
        AD_PLATFORMS.map(function (p) { return '<option value="' + esc(p) + '"' + (AD_CFG_UI.filterPlat === p ? ' selected' : '') + '>' + esc(p) + '</option>'; }).join('') +
      '</select></div>' +
      '<div class="q-item"><label>状态</label><select class="sel" id="ad-f-status" style="width:110px"><option value="">全部状态</option>' +
        ['已上架', '已下架'].map(function (st) { return '<option value="' + st + '"' + (AD_CFG_UI.filterStatus === st ? ' selected' : '') + '>' + st + '</option>'; }).join('') +
      '</select></div>' +
      '<div class="q-actions">' +
        '<button type="button" class="btn primary" id="adCfgSearchBtn">搜索</button>' +
        '<button type="button" class="btn" id="adCfgResetBtn">重置</button>' +
        '<button type="button" class="btn primary" id="adCfgAddBtn">＋ 添加广告配置</button>' +
      '</div>' +
    '</div>' +
    '<div class="card">' +
      '<div class="card-head"><div class="card-title"><span class="bar"></span>广告配置列表 <span class="card-sub">共 ' + rows.length + ' 条 · 同维度「定时 vs 定时」与「兜底 vs 兜底」不可重叠；「定时 vs 兜底」不冲突</span></div></div>' +
      '<div class="table-wrap"><table class="grid chg-table"><colgroup>' +
        '<col style="width:74px"><col style="width:220px"><col style="width:115px"><col style="width:165px">' +
        '<col style="width:165px"><col style="width:190px"><col style="width:82px"><col style="width:140px">' +
      '</colgroup>' +
      '<thead><tr><th class="col-center">ID</th><th>配置标题</th><th>资源位</th><th>平台</th><th>人群</th><th>生效模式 / 生效时间</th><th class="col-center">状态</th><th>操作</th></tr></thead>' +
      '<tbody id="adCfgTbody">' + tbody + '</tbody></table></div>' +
    '</div>' +
  '</div>';
}

function bindAdConfigPage() {
  const sBtn = $('#adCfgSearchBtn');
  if (sBtn) sBtn.onclick = function () {
    AD_CFG_UI.filterKw = ($('#ad-f-kw') || {}).value || '';
    AD_CFG_UI.filterSlot = ($('#ad-f-slot') || {}).value || '';
    AD_CFG_UI.filterPlat = ($('#ad-f-plat') || {}).value || '';
    AD_CFG_UI.filterStatus = ($('#ad-f-status') || {}).value || '';
    renderPage();
  };
  const rBtn = $('#adCfgResetBtn');
  if (rBtn) rBtn.onclick = function () {
    AD_CFG_UI.filterKw = '';
    AD_CFG_UI.filterSlot = '';
    AD_CFG_UI.filterPlat = '';
    AD_CFG_UI.filterStatus = '';
    renderPage();
  };
  const aBtn = $('#adCfgAddBtn');
  if (aBtn) aBtn.onclick = function () { openAdConfigModal(null); };
  const tb = $('#adCfgTbody');
  if (tb) tb.onclick = function (e) {
    const eb = e.target.closest('[data-ad-edit]');
    if (eb) { openAdConfigModal(Number(eb.dataset.adEdit)); return; }
    const tg = e.target.closest('[data-ad-toggle]');
    if (tg) {
      const rec = AD_CFG_UI.list.find(function (x) { return x.id === Number(tg.dataset.adToggle); });
      if (!rec) return;
      if (rec.status === '已下架') {
        const testRec = Object.assign({}, rec, { status: '已上架' });
        const err = checkAdConfigOverlap(testRec);
        if (err) { toast('上架拦截：' + err, 'error'); return; }
        rec.status = '已上架';
        toast('已上架配置 #' + rec.id);
      } else {
        rec.status = '已下架';
        toast('已下架配置 #' + rec.id);
      }
      renderPage();
      return;
    }
    const db = e.target.closest('[data-ad-del]');
    if (db) {
      const id = Number(db.dataset.adDel);
      AD_CFG_UI.list = AD_CFG_UI.list.filter(function (x) { return x.id !== id; });
      toast('已删除配置 #' + id);
      renderPage();
    }
  };
}

function openAdConfigModal(editId) {
  const orig = editId ? AD_CFG_UI.list.find(function (x) { return x.id === editId; }) : null;
  const draft = orig ? JSON.parse(JSON.stringify(orig)) : {
    id: null,
    title: '',
    slot: '全屏弹窗',
    platforms: ['华为'],
    audiences: ['新增用户'],
    mode: 'scheduled',
    startTime: '20:00',
    endTime: '08:00',
    status: '已上架'
  };

  function redrawForm() {
    const body = $('#adCfgModalBody');
    if (!body) return;
    body.innerHTML =
      '<div class="form">' +
        '<div class="form-item"><label class="label req">配置标题</label><div class="ctrl"><input type="text" class="inp" id="ad-m-title" placeholder="请输入广告配置标题" value="' + esc(draft.title) + '"></div></div>' +
        '<div class="form-item"><label class="label req">资源位</label><div class="ctrl"><select class="sel" id="ad-m-slot" style="width:220px">' +
          AD_SLOTS.map(function (s) { return '<option value="' + esc(s) + '"' + (draft.slot === s ? ' selected' : '') + '>' + esc(s) + '</option>'; }).join('') +
        '</select></div></div>' +
        '<div class="form-item" data-field="adPlat"><label class="label req">平台（多选）</label><div class="ctrl"><div class="check-group">' +
          AD_PLATFORMS.map(function (p) {
            return '<label class="check"><input type="checkbox" name="ad-m-plat" value="' + esc(p) + '"' + (draft.platforms.indexOf(p) >= 0 ? ' checked' : '') + '> ' + esc(p) + '</label>';
          }).join('') +
        '</div></div></div>' +
        '<div class="form-item"><label class="label req">人群（多选）</label><div class="ctrl"><div class="check-group">' +
          AD_AUDIENCES.map(function (a) {
            return '<label class="check"><input type="checkbox" name="ad-m-aud" value="' + esc(a) + '"' + (draft.audiences.indexOf(a) >= 0 ? ' checked' : '') + '> ' + esc(a) + '</label>';
          }).join('') +
        '</div></div></div>' +
        '<div class="form-item" data-field="adMode"><label class="label req">生效模式</label><div class="ctrl"><div class="radio-group">' +
          '<label class="radio"><input type="radio" name="ad-m-mode" value="fallback"' + (draft.mode === 'fallback' ? ' checked' : '') + '> 全天兜底（建议放合规版，未命中定时时生效）</label>' +
          '<label class="radio"><input type="radio" name="ad-m-mode" value="scheduled"' + (draft.mode === 'scheduled' ? ' checked' : '') + '> 定时生效（指定时间段覆盖兜底）</label>' +
        '</div></div></div>' +
        (draft.mode === 'scheduled'
          ? '<div class="form-item"><label class="label req">生效时间 ~ 结束时间</label><div class="ctrl" style="display:flex;align-items:center;gap:10px">' +
              '<input type="time" class="inp" id="ad-m-start" value="' + esc(draft.startTime || '20:00') + '" style="width:140px">' +
              '<span style="color:#64748b">至</span>' +
              '<input type="time" class="inp" id="ad-m-end" value="' + esc(draft.endTime || '08:00') + '" style="width:140px">' +
              '<span class="hint">24 小时制，支持跨午夜（如 20:00 至 08:00）；首尾相接不算重叠</span>' +
            '</div></div>'
          : '') +
        '<div class="form-item"><label class="label req">上线状态</label><div class="ctrl"><div class="radio-group">' +
          ['已上架', '已下架'].map(function (st) {
            return '<label class="radio"><input type="radio" name="ad-m-status" value="' + st + '"' + (draft.status === st ? ' checked' : '') + '> ' + st + '</label>';
          }).join('') +
        '</div><div class="hint">已下架（草稿）不拦截冲突，点击「上架」时触发四维交集防重叠校验。</div></div></div>' +
      '</div>';

    $('#ad-m-title').oninput = function (e) { draft.title = e.target.value; UI.modal.dirty = true; };
    $('#ad-m-slot').onchange = function (e) { draft.slot = e.target.value; UI.modal.dirty = true; };
    $$('input[name="ad-m-plat"]').forEach(function (cb) {
      cb.onchange = function () {
        draft.platforms = $$('input[name="ad-m-plat"]:checked').map(function (el) { return el.value; });
        UI.modal.dirty = true;
      };
    });
    $$('input[name="ad-m-aud"]').forEach(function (cb) {
      cb.onchange = function () {
        draft.audiences = $$('input[name="ad-m-aud"]:checked').map(function (el) { return el.value; });
        UI.modal.dirty = true;
      };
    });
    $$('input[name="ad-m-mode"]').forEach(function (rd) {
      rd.onchange = function () {
        if (rd.checked) { draft.mode = rd.value; UI.modal.dirty = true; redrawForm(); }
      };
    });
    if ($('#ad-m-start')) $('#ad-m-start').onchange = function (e) { draft.startTime = e.target.value; UI.modal.dirty = true; };
    if ($('#ad-m-end')) $('#ad-m-end').onchange = function (e) { draft.endTime = e.target.value; UI.modal.dirty = true; };
    $$('input[name="ad-m-status"]').forEach(function (rd) {
      rd.onchange = function () { if (rd.checked) { draft.status = rd.value; UI.modal.dirty = true; } };
    });
  }

  openModal({
    title: orig ? ('编辑广告配置 #' + orig.id) : '添加广告配置',
    width: '720px',
    ctx: { type: 'adConfigForm', id: draft.id, dirty: false },
    body: '<div id="adCfgModalBody"></div>',
    footer: '<button type="button" class="btn" data-act="modal-close">取消</button><button type="button" class="btn primary" id="adCfgSaveBtn">保存</button>',
    onMount: function () {
      redrawForm();
      $('#adCfgSaveBtn').onclick = function () {
        if (!draft.title.trim()) { toast('请输入配置标题', 'error'); return; }
        if (!draft.platforms.length) { toast('请至少选择 1 个平台', 'error'); return; }
        if (!draft.audiences.length) { toast('请至少选择 1 个人群', 'error'); return; }
        if (draft.mode === 'scheduled') {
          if (!draft.startTime || !draft.endTime) { toast('请填写完整的生效时间与结束时间', 'error'); return; }
          if (draft.startTime === draft.endTime) { toast('生效时间与结束时间不能相同（全天生效请选「全天兜底」）', 'error'); return; }
        } else {
          draft.startTime = '';
          draft.endTime = '';
        }
        const err = checkAdConfigOverlap(draft);
        if (err) { toast('保存拦截：' + err, 'error'); return; }
        const now = new Date();
        const pad = function (n) { return String(n).padStart(2, '0'); };
        draft.updatedAt = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()) + ' ' + pad(now.getHours()) + ':' + pad(now.getMinutes()) + ':' + pad(now.getSeconds());
        if (orig) {
          Object.assign(orig, draft);
          toast('已更新广告配置 #' + orig.id);
        } else {
          draft.id = AD_CFG_UI.nextId++;
          AD_CFG_UI.list.unshift(draft);
          toast('已新增广告配置 #' + draft.id);
        }
        UI.modal.dirty = false;
        closeModal(true);
        renderPage();
      };
    }
  });
}

/* =========================================================
   运营配置 · 资源位配置 · AB 测试配置（支持多实验组 & 全屏联动底部条）
   ========================================================= */
const AB_AD_TYPES = ['全屏', '底部条', '中心弹窗', '首页中间banner'];
const AB_SENSOR_KEYS = [
  'sleep_ad_abtest_key_1',
  'sleep_ad_abtest_key_2',
  'sleep_ad_abtest_key_3',
  'sleep_ad_abtest_key_4',
  'sleep_ad_abtest_key_5',
  'sleep_ad_abtest_key_6'
];
const AB_EXP_COLORS = ['#0f9f9f', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#10b981'];
const AB_AD_LIBRARY = {
  '全屏': [
    { id: '10669', name: '2-7日非会全屏（线上版）' },
    { id: '10674', name: '2-7日非会全屏（不展示对照）' },
    { id: '10675', name: '2-7日非会全屏（98包年送3个月）' },
    { id: '10665', name: '鸿蒙二单全屏（线上版）' },
    { id: '10663', name: '鸿蒙二单全屏（低价实验版）' },
    { id: '10664', name: '鸿蒙二单全屏（多SKU实验版）' }
  ],
  '底部条': [
    { id: '20101', name: '2-7日非会底部条（抄底福利·线上）' },
    { id: '20102', name: '2-7日非会底部条（限时领会员·实验1）' },
    { id: '20103', name: '2-7日非会底部条（仅限今日·实验2）' },
    { id: '20108', name: '鸿蒙二单底部条（线上版）' },
    { id: '20109', name: '鸿蒙二单底部条（实验版A）' },
    { id: '20110', name: '鸿蒙二单底部条（实验版B）' }
  ],
  '中心弹窗': [
    { id: '30201', name: '首页中心弹窗（线上常规版）' },
    { id: '30202', name: '首页中心弹窗（动效强化版）' },
    { id: '30203', name: '首页中心弹窗（大字报折扣版）' }
  ],
  '首页中间banner': [
    { id: '40301', name: '首页中间banner（线上默认）' },
    { id: '40302', name: '首页中间banner（睡眠挑战赛）' },
    { id: '40303', name: '首页中间banner（包年特惠）' }
  ]
};

const AB_TEST_STATE = {
  env: 'formal',
  filterId: '',
  filterStatus: '进行',
  filterType: '',
  nextId: 50,
  list: [
    {
      id: 49,
      env: 'formal',
      title: '2-7日非会全屏（展示/不展示）',
      adType: '全屏',
      onlineId: 'NONE',
      onlineBottomId: '',
      onlineRate: 50,
      status: '进行',
      sensorKey: 'sleep_ad_abtest_key_1',
      createdAt: '2026-12-07 11:04:02',
      experiments: [
        { expId: '10674', expBottomId: '20102', rate: 50 }
      ]
    },
    {
      id: 48,
      env: 'formal',
      title: '鸿蒙二单多组价格实验',
      adType: '全屏',
      onlineId: '10665',
      onlineBottomId: '20108',
      onlineRate: 40,
      status: '进行',
      sensorKey: 'sleep_ad_abtest_key_2',
      createdAt: '2026-11-27 14:56:05',
      experiments: [
        { expId: '10663', expBottomId: '20109', rate: 30 },
        { expId: '10664', expBottomId: '20110', rate: 30 }
      ]
    },
    {
      id: 47,
      env: 'mirror',
      title: '首页中心弹窗动效测试（mirror）',
      adType: '中心弹窗',
      onlineId: '30201',
      onlineBottomId: '',
      onlineRate: 50,
      status: '进行',
      sensorKey: 'sleep_ad_abtest_key_3',
      createdAt: '2026-12-10 16:20:11',
      experiments: [
        { expId: '30202', expBottomId: '', rate: 50 }
      ]
    }
  ]
};

function abAdOptionLabel(type, id) {
  const arr = AB_AD_LIBRARY[type] || [];
  const hit = arr.find(function (x) { return x.id === String(id); });
  return hit ? (hit.id + ' · ' + hit.name) : String(id || '');
}

function abTotalRateOf(onlineRate, experiments) {
  const expSum = (experiments || []).reduce(function (acc, item) {
    return acc + (Number(item.rate) || 0);
  }, 0);
  return (Number(onlineRate) || 0) + expSum;
}

function abTestPageHTML() {
  const s = AB_TEST_STATE;
  const rows = s.list.filter(function (item) {
    if (item.env !== s.env) return false;
    if (s.filterId.trim() && String(item.id) !== s.filterId.trim()) return false;
    if (s.filterStatus && item.status !== s.filterStatus) return false;
    if (s.filterType && item.adType !== s.filterType) return false;
    return true;
  });

  const tbody = rows.length ? rows.map(function (item) {
    const onlineRate = Number(item.onlineRate || 0);
    const onlineTag = item.onlineId === 'NONE'
      ? '<span class="tag tag-orange">不展示 · ' + onlineRate + '%</span>'
      : '<span class="tag tag-gray">[' + esc(item.onlineId) + '] · ' + onlineRate + '%</span>';
    const onlineCell = '<div class="ab-tag-stack">' +
      onlineTag +
      (item.adType === '全屏' && item.onlineId !== 'NONE' && item.onlineBottomId ? '<span class="ab-tag-sub">底部条：[' + esc(item.onlineBottomId) + ']</span>' : '') +
      '</div>';
    const expCell = '<div class="ab-tag-stack">' + item.experiments.map(function (ex, idx) {
      const tagHtml = ex.expId === 'NONE'
        ? '<span class="tag tag-orange">实验' + (idx + 1) + '：不展示 · ' + Number(ex.rate || 0) + '%</span>'
        : '<span class="tag tag-teal">实验' + (idx + 1) + '：[' + esc(ex.expId) + '] · ' + Number(ex.rate || 0) + '%</span>';
      return '<div>' + tagHtml +
        (item.adType === '全屏' && ex.expId !== 'NONE' && ex.expBottomId ? ' <span class="ab-tag-sub">底部条：[' + esc(ex.expBottomId) + ']</span>' : '') +
        '</div>';
    }).join('') + '</div>';
    const statusTag = item.status === '进行'
      ? '<span class="tag tag-green">进行</span>'
      : '<span class="tag tag-gray">下架</span>';
    return '<tr>' +
      '<td class="col-center"><b>' + item.id + '</b></td>' +
      '<td><div style="font-weight:500;color:#1e293b">' + esc(item.title) + '</div></td>' +
      '<td>' + esc(item.adType) + '</td>' +
      '<td>' + onlineCell + '</td>' +
      '<td>' + expCell + '</td>' +
      '<td class="col-center">' + statusTag + '</td>' +
      '<td><span class="mono" style="color:#475569">' + esc(item.sensorKey) + '</span></td>' +
      '<td style="font-size:12px;color:#64748b">' + esc(item.createdAt) + '</td>' +
      '<td>' + (item.env === 'formal' ? '正式(线上)' : '测试(mirror)') + '</td>' +
      '<td><div class="chg-ops">' +
        '<button type="button" class="op-link" data-act="ab-edit" data-id="' + item.id + '">编辑</button>' +
        '<button type="button" class="op-link preview" data-act="ab-copy" data-id="' + item.id + '">复制</button>' +
      '</div></td>' +
    '</tr>';
  }).join('') : '<tr><td colspan="10" style="text-align:center;color:#98a2b3;padding:36px 0">暂无匹配的 AB 测试配置</td></tr>';

  return '<div class="page" id="abTestPage">' +
    '<div class="ob-env-tabs">' +
      '<button type="button" class="ob-env-btn' + (s.env === 'formal' ? ' active' : '') + '" data-ab-env="formal">正式</button>' +
      '<button type="button" class="ob-env-btn' + (s.env === 'mirror' ? ' active' : '') + '" data-ab-env="mirror">测试(mirror)</button>' +
    '</div>' +
    '<div class="query-card">' +
      '<div class="q-item"><label>实验ID</label><input type="text" class="inp" id="abFilterId" placeholder="请输入ID" value="' + esc(s.filterId) + '" style="width:140px"></div>' +
      '<div class="q-item"><label>状态</label><select class="sel" id="abFilterStatus" style="width:120px">' +
        '<option value=""' + (s.filterStatus === '' ? ' selected' : '') + '>全部状态</option>' +
        '<option value="进行"' + (s.filterStatus === '进行' ? ' selected' : '') + '>进行</option>' +
        '<option value="下架"' + (s.filterStatus === '下架' ? ' selected' : '') + '>下架</option>' +
      '</select></div>' +
      '<div class="q-item"><label>广告类型</label><select class="sel" id="abFilterType" style="width:150px">' +
        '<option value="">选择广告类型</option>' +
        AB_AD_TYPES.map(function (t) {
          return '<option value="' + esc(t) + '"' + (s.filterType === t ? ' selected' : '') + '>' + esc(t) + '</option>';
        }).join('') +
      '</select></div>' +
      '<div class="q-actions">' +
        '<button type="button" class="btn primary" id="abSearchBtn">搜索</button>' +
        '<button type="button" class="btn" id="abResetBtn">重置</button>' +
        '<button type="button" class="btn primary" id="abAddBtn">＋ 添加</button>' +
      '</div>' +
    '</div>' +
    '<div class="card">' +
      '<div class="card-head">' +
        '<div class="card-title"><span class="bar"></span>AB 测试配置列表 <span class="card-sub">共 ' + rows.length + ' 条 · 支持多实验组（线上组 + 实验1 + 实验2… 合计 100%）</span></div>' +
      '</div>' +
      '<div class="table-wrap"><table class="grid chg-table">' +
        '<colgroup>' +
          '<col style="width:62px">' +
          '<col style="width:190px">' +
          '<col style="width:92px">' +
          '<col style="width:155px">' +
          '<col style="width:245px">' +
          '<col style="width:74px">' +
          '<col style="width:170px">' +
          '<col style="width:145px">' +
          '<col style="width:96px">' +
          '<col style="width:96px">' +
        '</colgroup>' +
        '<thead><tr>' +
          '<th class="col-center">ID</th>' +
          '<th>标题</th>' +
          '<th>广告类型</th>' +
          '<th>线上ID</th>' +
          '<th>实验ID（多组）</th>' +
          '<th class="col-center">状态</th>' +
          '<th>神策KEY</th>' +
          '<th>创建时间</th>' +
          '<th>环境</th>' +
          '<th>操作</th>' +
        '</tr></thead>' +
        '<tbody id="abTbody">' + tbody + '</tbody>' +
      '</table></div>' +
    '</div>' +
  '</div>';
}

function bindAbTestPage() {
  $$('[data-ab-env]').forEach(function (btn) {
    btn.onclick = function () {
      AB_TEST_STATE.env = btn.dataset.abEnv;
      renderPage();
    };
  });
  const searchBtn = $('#abSearchBtn');
  if (searchBtn) searchBtn.onclick = function () {
    AB_TEST_STATE.filterId = $('#abFilterId').value;
    AB_TEST_STATE.filterStatus = $('#abFilterStatus').value;
    AB_TEST_STATE.filterType = $('#abFilterType').value;
    renderPage();
  };
  const resetBtn = $('#abResetBtn');
  if (resetBtn) resetBtn.onclick = function () {
    AB_TEST_STATE.filterId = '';
    AB_TEST_STATE.filterStatus = '进行';
    AB_TEST_STATE.filterType = '';
    renderPage();
  };
  const addBtn = $('#abAddBtn');
  if (addBtn) addBtn.onclick = function () { openAbTestModal(null, false); };
  const tbody = $('#abTbody');
  if (tbody) tbody.onclick = function (e) {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const id = Number(btn.dataset.id);
    const item = AB_TEST_STATE.list.find(function (x) { return x.id === id; });
    if (!item) return;
    if (btn.dataset.act === 'ab-edit') openAbTestModal(item, false);
    if (btn.dataset.act === 'ab-copy') openAbTestModal(item, true);
  };
}

function openAbTestModal(existing, isCopy) {
  const draft = existing ? {
    id: isCopy ? null : existing.id,
    env: existing.env,
    title: isCopy ? (existing.title + '（副本）') : existing.title,
    adType: existing.adType,
    onlineId: existing.onlineId,
    onlineBottomId: existing.onlineBottomId || '',
    onlineRate: Number(existing.onlineRate || 0),
    status: existing.status,
    sensorKey: existing.sensorKey,
    experiments: existing.experiments.map(function (ex) {
      return { expId: ex.expId, expBottomId: ex.expBottomId || '', rate: Number(ex.rate) || 0 };
    })
  } : {
    id: null,
    env: AB_TEST_STATE.env,
    title: '',
    adType: '全屏',
    onlineId: '',
    onlineBottomId: '',
    onlineRate: 100,
    status: '进行',
    sensorKey: '',
    experiments: []
  };

  function adOptionsHTML(type, selectedVal, placeholder, allowNone) {
    const list = AB_AD_LIBRARY[type] || [];
    const noneOpt = allowNone
      ? '<option value="NONE"' + (selectedVal === 'NONE' ? ' selected' : '') + '>不展示（空策略 / 不弹出）</option>'
      : '';
    return '<option value="">' + esc(placeholder) + '</option>' + noneOpt + list.map(function (x) {
      return '<option value="' + esc(x.id) + '"' + (String(selectedVal) === String(x.id) ? ' selected' : '') + '>' + esc(x.id + ' · ' + x.name) + '</option>';
    }).join('');
  }

  function ratioSummaryHTML() {
    const onlineRate = Math.max(0, Number(draft.onlineRate) || 0);
    const expSum = draft.experiments.reduce(function (a, b) { return a + (Number(b.rate) || 0); }, 0);
    const total = onlineRate + expSum;
    const isExact = total === 100;
    const denom = total > 100 ? total : 100;
    const segs = [];
    if (onlineRate > 0) {
      segs.push('<div class="ab-ratio-seg" style="width:' + (onlineRate / denom * 100).toFixed(2) + '%;background:#64748b" title="线上组 ' + onlineRate + '%"></div>');
    }
    draft.experiments.forEach(function (ex, idx) {
      const r = Math.max(0, Number(ex.rate) || 0);
      const color = AB_EXP_COLORS[idx % AB_EXP_COLORS.length];
      if (r > 0) segs.push('<div class="ab-ratio-seg" style="width:' + (r / denom * 100).toFixed(2) + '%;background:' + color + '" title="实验' + (idx + 1) + ' ' + r + '%"></div>');
    });

    const legend = ['<span><i class="dot" style="background:#64748b"></i>线上组：<b>' + onlineRate + '%</b></span>'];
    draft.experiments.forEach(function (ex, idx) {
      const color = AB_EXP_COLORS[idx % AB_EXP_COLORS.length];
      legend.push('<span><i class="dot" style="background:' + color + '"></i>实验' + (idx + 1) + '：<b>' + (Number(ex.rate) || 0) + '%</b></span>');
    });

    const headRight = isExact
      ? '<span style="color:#16a34a;font-weight:600">当前合计 100%（满足保存条件）</span>'
      : (total > 100
          ? '<span class="warn">当前合计 ' + total + '%（超出 ' + (total - 100) + '%），线上组 + 所有实验比例必须等于 100%</span>'
          : '<span class="warn">当前合计 ' + total + '%（还差 ' + (100 - total) + '%），线上组 + 所有实验比例必须等于 100%</span>');

    return '<div class="ab-ratio-box' + (!isExact ? ' over' : '') + '" id="abRatioBar">' +
      '<div class="ab-ratio-head"><span>流量分配比例（线上组 + 所有实验组必须等于 100%）</span>' + headRight + '</div>' +
      '<div class="ab-ratio-track">' + segs.join('') + '</div>' +
      '<div class="ab-ratio-legend">' + legend.join('') + '</div>' +
    '</div>';
  }

  function renderForm() {
    const isFull = draft.adType === '全屏';
    const bodyEl = $('#abModalBody');
    if (!bodyEl) return;

    const expCardsHTML = draft.experiments.length ? draft.experiments.map(function (ex, idx) {
      const color = AB_EXP_COLORS[idx % AB_EXP_COLORS.length];
      const rateVal = Math.max(0, Math.min(100, Number(ex.rate) || 0));
      return '<div class="ab-exp-card" data-ab-exp-idx="' + idx + '">' +
        '<div class="ab-exp-head">' +
          '<span class="ab-exp-badge"><i class="ab-exp-dot" style="background:' + color + '"></i>实验 ' + (idx + 1) + '</span>' +
          '<button type="button" class="op-link danger" data-ab-del-exp="' + idx + '">删除</button>' +
        '</div>' +
        '<div class="form" style="padding:4px 0 2px;gap:14px">' +
          '<div class="form-item">' +
            '<div class="label req">实验ID</div>' +
            '<div class="ctrl">' +
              '<select class="sel" data-ab-exp-id="' + idx + '">' + adOptionsHTML(draft.adType, ex.expId, '请选择实验ID（支持选「不展示」）', true) + '</select>' +
            '</div>' +
          '</div>' +
          (isFull && ex.expId !== 'NONE' ? (
            '<div class="form-item">' +
              '<div class="label">底部条实验ID</div>' +
              '<div class="ctrl">' +
                '<select class="sel" data-ab-exp-bottom="' + idx + '">' + adOptionsHTML('底部条', ex.expBottomId, '请选择底部条实验ID（选填，全屏联动）', false) + '</select>' +
              '</div>' +
            '</div>'
          ) : '') +
          '<div class="form-item">' +
            '<div class="label req">实验比例</div>' +
            '<div class="ctrl">' +
              '<div class="ab-slider-row">' +
                '<input type="range" min="0" max="100" step="1" value="' + rateVal + '" data-ab-exp-range="' + idx + '">' +
                '<div class="chg-stepper">' +
                  '<button type="button" data-ab-step="-1" data-idx="' + idx + '">−</button>' +
                  '<input type="number" min="0" max="100" value="' + rateVal + '" data-ab-exp-rate="' + idx + '">' +
                  '<button type="button" data-ab-step="1" data-idx="' + idx + '">＋</button>' +
                '</div>' +
                '<span class="chg-stepper-unit">%</span>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('') : '<div class="ab-exp-empty">暂未添加实验组，请点击上方「＋ 添加实验」新增实验 1</div>';

    bodyEl.innerHTML =
      '<div class="form">' +
        '<div class="form-item" data-field="abTitle">' +
          '<div class="label req">标题</div>' +
          '<div class="ctrl"><input type="text" class="inp" id="abTitle" value="' + esc(draft.title) + '" placeholder="请输入实验标题"></div>' +
        '</div>' +
        '<div class="form-item" data-field="abType">' +
          '<div class="label req">广告类型</div>' +
          '<div class="ctrl">' +
            '<select class="sel" id="abAdType">' +
              '<option value="">请选择广告类型</option>' +
              AB_AD_TYPES.map(function (t) {
                return '<option value="' + esc(t) + '"' + (draft.adType === t ? ' selected' : '') + '>' + esc(t) + '</option>';
              }).join('') +
            '</select>' +
            (isFull ? '<div class="hint">选择「全屏」时，自动展示底部条线上ID及各实验组的底部条实验ID</div>' : '') +
          '</div>' +
        '</div>' +
        '<div class="form-item" data-field="abOnline">' +
          '<div class="label req">线上ID</div>' +
          '<div class="ctrl">' +
            '<select class="sel" id="abOnlineId">' + adOptionsHTML(draft.adType, draft.onlineId, '请选择线上ID（支持选「不展示」）', true) + '</select>' +
          '</div>' +
        '</div>' +
        (isFull && draft.onlineId !== 'NONE' ? (
          '<div class="form-item" data-field="abOnlineBottom">' +
            '<div class="label">底部条线上ID</div>' +
            '<div class="ctrl">' +
              '<select class="sel" id="abOnlineBottomId">' + adOptionsHTML('底部条', draft.onlineBottomId, '请选择底部条线上ID（选填，全屏联动）', false) + '</select>' +
            '</div>' +
          '</div>'
        ) : '') +
        '<div class="form-item" data-field="abOnlineRate">' +
          '<div class="label req">线上组比例</div>' +
          '<div class="ctrl">' +
            '<div class="ab-slider-row">' +
              '<input type="range" min="0" max="100" step="1" value="' + Math.max(0, Math.min(100, Number(draft.onlineRate) || 0)) + '" id="abOnlineRateRange">' +
              '<div class="chg-stepper">' +
                '<button type="button" id="abOnlineRateMinus">−</button>' +
                '<input type="number" min="0" max="100" value="' + Math.max(0, Math.min(100, Number(draft.onlineRate) || 0)) + '" id="abOnlineRateInput">' +
                '<button type="button" id="abOnlineRatePlus">＋</button>' +
              '</div>' +
              '<span class="chg-stepper-unit">%</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="form-item" data-field="abStatus">' +
          '<div class="label req">实验状态</div>' +
          '<div class="ctrl">' +
            '<div class="radio-group">' +
              '<label class="radio"><input type="radio" name="ab-status" value="进行"' + (draft.status === '进行' ? ' checked' : '') + '> 进行</label>' +
              '<label class="radio"><input type="radio" name="ab-status" value="下架"' + (draft.status === '下架' ? ' checked' : '') + '> 下架</label>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="form-item" data-field="abSensor">' +
          '<div class="label req">神策上报</div>' +
          '<div class="ctrl">' +
            '<div class="ab-sensor-grid">' +
              AB_SENSOR_KEYS.map(function (k) {
                return '<label class="radio" style="font-size:12.5px">' +
                  '<input type="radio" name="ab-sensor" value="' + esc(k) + '"' + (draft.sensorKey === k ? ' checked' : '') + '> ' + esc(k) +
                '</label>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="ab-section-bar">' +
        '<div class="ab-section-title">实验组配置 <span class="card-sub">已添加 ' + draft.experiments.length + ' 组</span></div>' +
        '<button type="button" class="btn primary" id="abAddExpBtn">＋ 添加实验</button>' +
      '</div>' +
      ratioSummaryHTML() +
      '<div class="ab-exp-list" id="abExpList">' + expCardsHTML + '</div>';

    bindFormEvents();
    renderReviewNotes();
  }

  function abEqualSplit() {
    const n = 1 + draft.experiments.length;
    const base = Math.floor(100 / n);
    const rem = 100 - base * n;
    draft.onlineRate = base + rem;
    draft.experiments.forEach(function (ex) { ex.rate = base; });
  }

  function syncRateControls() {
    const total = abTotalRateOf(draft.onlineRate, draft.experiments);
    const onlineVal = Math.max(0, Number(draft.onlineRate) || 0);
    const onlineOther = total - onlineVal;
    const onlineMax = Math.max(0, 100 - onlineOther);

    const oRange = $('#abOnlineRateRange');
    const oInput = $('#abOnlineRateInput');
    const oMinus = $('#abOnlineRateMinus');
    const oPlus = $('#abOnlineRatePlus');
    if (oRange) { oRange.value = onlineVal; oRange.disabled = (onlineMax === 0 && onlineVal === 0); }
    if (oInput) { oInput.value = onlineVal; oInput.max = onlineMax; oInput.disabled = (onlineMax === 0 && onlineVal === 0); }
    if (oMinus) oMinus.disabled = onlineVal <= 0;
    if (oPlus) oPlus.disabled = total >= 100;

    draft.experiments.forEach(function (ex, idx) {
      const val = Math.max(0, Number(ex.rate) || 0);
      const other = total - val;
      const maxAllowed = Math.max(0, 100 - other);
      const rng = $('[data-ab-exp-range="' + idx + '"]');
      const inp = $('[data-ab-exp-rate="' + idx + '"]');
      const minus = $('[data-ab-step="-1"][data-idx="' + idx + '"]');
      const plus = $('[data-ab-step="1"][data-idx="' + idx + '"]');
      if (rng) { rng.value = val; rng.disabled = (maxAllowed === 0 && val === 0); }
      if (inp) { inp.value = val; inp.max = maxAllowed; inp.disabled = (maxAllowed === 0 && val === 0); }
      if (minus) minus.disabled = val <= 0;
      if (plus) plus.disabled = total >= 100;
    });
    updateRatioOnly();
  }

  function updateRatioOnly() {
    const bar = $('#abRatioBar');
    if (bar) bar.outerHTML = ratioSummaryHTML();
  }

  function bindFormEvents() {
    const titleEl = $('#abTitle');
    if (titleEl) titleEl.oninput = function () { draft.title = titleEl.value; UI.modal.dirty = true; };

    const typeEl = $('#abAdType');
    if (typeEl) typeEl.onchange = function () {
      const nextType = typeEl.value;
      if (nextType !== draft.adType) {
        draft.adType = nextType;
        draft.onlineId = '';
        if (nextType !== '全屏') {
          draft.onlineBottomId = '';
          draft.experiments.forEach(function (ex) { ex.expId = ''; ex.expBottomId = ''; });
        } else {
          draft.experiments.forEach(function (ex) { ex.expId = ''; });
        }
        UI.modal.dirty = true;
        renderForm();
      }
    };

    const onlineEl = $('#abOnlineId');
    if (onlineEl) onlineEl.onchange = function () {
      const prevNone = draft.onlineId === 'NONE';
      draft.onlineId = onlineEl.value;
      if (draft.onlineId === 'NONE') draft.onlineBottomId = '';
      UI.modal.dirty = true;
      if (draft.adType === '全屏' && (prevNone !== (draft.onlineId === 'NONE'))) renderForm();
    };

    const onlineBottomEl = $('#abOnlineBottomId');
    if (onlineBottomEl) onlineBottomEl.onchange = function () { draft.onlineBottomId = onlineBottomEl.value; UI.modal.dirty = true; };

    function setOnlineRate(v) {
      const expSum = draft.experiments.reduce(function (a, b) { return a + (Number(b.rate) || 0); }, 0);
      const maxAllowed = Math.max(0, 100 - expSum);
      const raw = parseInt(v, 10);
      const val = Math.max(0, Math.min(maxAllowed, isNaN(raw) ? 0 : raw));
      draft.onlineRate = val;
      UI.modal.dirty = true;
      syncRateControls();
    }
    const onlineRateRange = $('#abOnlineRateRange');
    if (onlineRateRange) onlineRateRange.oninput = function () { setOnlineRate(onlineRateRange.value); };
    const onlineRateInput = $('#abOnlineRateInput');
    if (onlineRateInput) onlineRateInput.oninput = function () { setOnlineRate(onlineRateInput.value); };
    const onlineRateMinus = $('#abOnlineRateMinus');
    if (onlineRateMinus) onlineRateMinus.onclick = function () { setOnlineRate((Number(draft.onlineRate) || 0) - 1); };
    const onlineRatePlus = $('#abOnlineRatePlus');
    if (onlineRatePlus) onlineRatePlus.onclick = function () { setOnlineRate((Number(draft.onlineRate) || 0) + 1); };

    $$('#abModalBody input[name="ab-status"]').forEach(function (r) {
      r.onchange = function () { if (r.checked) { draft.status = r.value; UI.modal.dirty = true; } };
    });
    $$('#abModalBody input[name="ab-sensor"]').forEach(function (r) {
      r.onchange = function () { if (r.checked) { draft.sensorKey = r.value; UI.modal.dirty = true; } };
    });

    const addExpBtn = $('#abAddExpBtn');
    if (addExpBtn) addExpBtn.onclick = function () {
      draft.experiments.push({ expId: '', expBottomId: '', rate: 0 });
      abEqualSplit();
      UI.modal.dirty = true;
      renderForm();
    };

    $$('[data-ab-del-exp]').forEach(function (btn) {
      btn.onclick = function () {
        const idx = Number(btn.dataset.abDelExp);
        draft.experiments.splice(idx, 1);
        UI.modal.dirty = true;
        renderForm();
      };
    });

    $$('[data-ab-exp-id]').forEach(function (sel) {
      sel.onchange = function () {
        const idx = Number(sel.dataset.abExpId);
        const prevNone = draft.experiments[idx].expId === 'NONE';
        draft.experiments[idx].expId = sel.value;
        if (sel.value === 'NONE') draft.experiments[idx].expBottomId = '';
        UI.modal.dirty = true;
        if (draft.adType === '全屏' && (prevNone !== (sel.value === 'NONE'))) renderForm();
      };
    });

    $$('[data-ab-exp-bottom]').forEach(function (sel) {
      sel.onchange = function () {
        draft.experiments[Number(sel.dataset.abExpBottom)].expBottomId = sel.value;
        UI.modal.dirty = true;
      };
    });

    function setExpRate(idx, v) {
      const otherSum = (Number(draft.onlineRate) || 0) + draft.experiments.reduce(function (a, b, j) {
        return a + (j === idx ? 0 : (Number(b.rate) || 0));
      }, 0);
      const maxAllowed = Math.max(0, 100 - otherSum);
      const raw = parseInt(v, 10);
      const val = Math.max(0, Math.min(maxAllowed, isNaN(raw) ? 0 : raw));
      draft.experiments[idx].rate = val;
      UI.modal.dirty = true;
      syncRateControls();
    }

    $$('[data-ab-exp-range]').forEach(function (rng) {
      rng.oninput = function () { setExpRate(Number(rng.dataset.abExpRange), rng.value); };
    });

    $$('[data-ab-exp-rate]').forEach(function (inp) {
      inp.oninput = function () { setExpRate(Number(inp.dataset.abExpRate), inp.value); };
    });

    $$('[data-ab-step]').forEach(function (btn) {
      btn.onclick = function () {
        const idx = Number(btn.dataset.idx);
        const delta = Number(btn.dataset.abStep);
        setExpRate(idx, (Number(draft.experiments[idx].rate) || 0) + delta);
      };
    });

    syncRateControls();
  }

  openModal({
    title: draft.id ? ('编辑 AB 测试 · ID ' + draft.id) : (isCopy ? '复制 AB 测试' : '添加 AB 测试'),
    wide: true,
    ctx: { type: 'abTestForm', id: draft.id, dirty: false },
    body: '<div id="abModalBody"></div>',
    footer: '<button type="button" class="btn" data-act="modal-close">取消</button><button type="button" class="btn primary" id="abSaveBtn">保存</button>',
    onMount: function () {
      renderForm();
      const saveBtn = $('#abSaveBtn');
      if (saveBtn) saveBtn.onclick = function () {
        if (!draft.title.trim()) { toast('请输入实验标题', 'error'); return; }
        if (!draft.adType) { toast('请选择广告类型', 'error'); return; }
        if (!draft.onlineId) { toast('请选择线上ID', 'error'); return; }
        if (!draft.sensorKey) { toast('请选择神策上报 KEY', 'error'); return; }
        if (!draft.experiments.length) { toast('请点击「＋ 添加实验」至少添加 1 个实验组', 'error'); return; }
        const usedIds = new Set([draft.onlineId]);
        let totalExpRate = 0;
        for (let i = 0; i < draft.experiments.length; i++) {
          const ex = draft.experiments[i];
          if (!ex.expId) { toast('请选择「实验 ' + (i + 1) + '」的实验ID', 'error'); return; }
          if (usedIds.has(ex.expId)) { toast('「实验 ' + (i + 1) + '」的实验ID 与线上ID或其他实验重复', 'error'); return; }
          usedIds.add(ex.expId);
          const r = Number(ex.rate) || 0;
          if (r <= 0) { toast('「实验 ' + (i + 1) + '」的实验比例须大于 0%', 'error'); return; }
          totalExpRate += r;
        }
        const totalRate = abTotalRateOf(draft.onlineRate, draft.experiments);
        if (totalRate !== 100) {
          toast('线上组比例与所有实验比例之和必须等于 100%（当前合计 ' + totalRate + '%）', 'error');
          return;
        }
        const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 19);
        if (draft.id) {
          const target = AB_TEST_STATE.list.find(function (x) { return x.id === draft.id; });
          if (target) {
            target.title = draft.title.trim();
            target.adType = draft.adType;
            target.onlineId = draft.onlineId;
            target.onlineBottomId = (draft.adType === '全屏' && draft.onlineId !== 'NONE') ? draft.onlineBottomId : '';
            target.onlineRate = Number(draft.onlineRate) || 0;
            target.status = draft.status;
            target.sensorKey = draft.sensorKey;
            target.experiments = draft.experiments.map(function (ex) {
              return { expId: ex.expId, expBottomId: (draft.adType === '全屏' && ex.expId !== 'NONE') ? ex.expBottomId : '', rate: Number(ex.rate) };
            });
          }
          toast('已保存 AB 测试配置 · ID ' + draft.id);
        } else {
          const newId = AB_TEST_STATE.nextId++;
          AB_TEST_STATE.list.unshift({
            id: newId,
            env: draft.env,
            title: draft.title.trim(),
            adType: draft.adType,
            onlineId: draft.onlineId,
            onlineBottomId: (draft.adType === '全屏' && draft.onlineId !== 'NONE') ? draft.onlineBottomId : '',
            onlineRate: Number(draft.onlineRate) || 0,
            status: draft.status,
            sensorKey: draft.sensorKey,
            createdAt: nowStr,
            experiments: draft.experiments.map(function (ex) {
              return { expId: ex.expId, expBottomId: (draft.adType === '全屏' && ex.expId !== 'NONE') ? ex.expBottomId : '', rate: Number(ex.rate) };
            })
          });
          toast('已新增 AB 测试配置 · ID ' + newId);
        }
        closeModal(true);
        renderPage();
      };
    }
  });
}

/* =========================================================
   内嵌历史模块（用户睡眠监测记录）
   ========================================================= */
const EMBED_B64 = {
  abTest: "PCFkb2N0eXBlIGh0bWw+CjxodG1sIGxhbmc9InpoLUNOIj48aGVhZD48bWV0YSBjaGFyc2V0PSJVVEYtOCI+PG1ldGEgbmFtZT0idmlld3BvcnQiIGNvbnRlbnQ9IndpZHRoPWRldmljZS13aWR0aCxpbml0aWFsLXNjYWxlPTEiPjx0aXRsZT7nhornjKvnnaHnnKDnrqHnkIblkI7lj7AgwrcgQULmtYvor5XphY3nva48L3RpdGxlPjxsaW5rIHJlbD0iaWNvbiIgaHJlZj0iZGF0YTppbWFnZS9zdmcreG1sLCUzQ3N2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCAzMiAzMiclM0UlM0NyZWN0IHdpZHRoPSczMicgaGVpZ2h0PSczMicgcng9JzgnIGZpbGw9JyUyMzMwM2Y5NCcvJTNFJTNDdGV4dCB4PSc2JyB5PScyNCcgZm9udC1zaXplPScyNCcgZmlsbD0nd2hpdGUnJTNFUCUzQy90ZXh0JTNFJTNDL3N2ZyUzRSI+PHN0eWxlPgo6cm9vdHstLWJsdWU6IzQwOWVmZjstLXRleHQ6IzYwNjI2NjstLW11dGVkOiM5MDkzOTk7LS1saW5lOiNkY2RmZTY7LS1iZzojZjBmMWY4Oy0tZ3JlZW46IzAwOWI4ZH0qe2JveC1zaXppbmc6Ym9yZGVyLWJveH1ib2R5e21hcmdpbjowO2ZvbnQ6MTRweC8xLjYgLWFwcGxlLXN5c3RlbSxCbGlua01hY1N5c3RlbUZvbnQsIlBpbmdGYW5nIFNDIiwiTWljcm9zb2Z0IFlhSGVpIixzYW5zLXNlcmlmO2NvbG9yOnZhcigtLXRleHQpO2JhY2tncm91bmQ6dmFyKC0tYmcpfWJ1dHRvbixpbnB1dCxzZWxlY3QsdGV4dGFyZWF7Zm9udDppbmhlcml0fWJ1dHRvbntjdXJzb3I6cG9pbnRlcn1idXR0b246ZGlzYWJsZWR7Y3Vyc29yOmRlZmF1bHQ7b3BhY2l0eTouNDh9YnV0dG9uOmZvY3VzLXZpc2libGUsaW5wdXQ6Zm9jdXMtdmlzaWJsZSxzZWxlY3Q6Zm9jdXMtdmlzaWJsZSx0ZXh0YXJlYTpmb2N1cy12aXNpYmxle291dGxpbmU6M3B4IHNvbGlkICNhOGQzZmY7b3V0bGluZS1vZmZzZXQ6MnB4fWJ1dHRvbntib3JkZXI6MXB4IHNvbGlkIHZhcigtLWxpbmUpO2JhY2tncm91bmQ6I2ZmZjtjb2xvcjp2YXIoLS10ZXh0KTtib3JkZXItcmFkaXVzOjRweDtwYWRkaW5nOjlweCAyMHB4O2xpbmUtaGVpZ2h0OjEuNX1idXR0b246aG92ZXI6bm90KDpkaXNhYmxlZCl7Y29sb3I6dmFyKC0tYmx1ZSk7Ym9yZGVyLWNvbG9yOiNhOWQzZmY7YmFja2dyb3VuZDojZWNmNWZmfS5wcmltYXJ5e2JhY2tncm91bmQ6dmFyKC0tYmx1ZSk7Ym9yZGVyLWNvbG9yOnZhcigtLWJsdWUpO2NvbG9yOiNmZmZ9LnByaW1hcnk6aG92ZXI6bm90KDpkaXNhYmxlZCl7Y29sb3I6I2ZmZjtiYWNrZ3JvdW5kOiM2NmIxZmZ9LnRleHQtYnRue2JvcmRlcjowO2JhY2tncm91bmQ6bm9uZTtjb2xvcjp2YXIoLS1ibHVlKTtwYWRkaW5nOjRweCA4cHh9LnRvcGJhcntoZWlnaHQ6NjBweDtkaXNwbGF5OmZsZXg7YWxpZ24taXRlbXM6Y2VudGVyO2JhY2tncm91bmQ6d2hpdGU7Ym9yZGVyLWJvdHRvbToxcHggc29saWQgI2ViZWVmNTtwYWRkaW5nOjAgMjVweDtnYXA6MzBweH0uYnJhbmR7ZGlzcGxheTpmbGV4O2FsaWduLWl0ZW1zOmNlbnRlcjtnYXA6MTJweDt3aWR0aDoxOTBweDtjb2xvcjojNTI2NmFjO2ZvbnQtd2VpZ2h0OjYwMDtmb250LXNpemU6MTZweDt3aGl0ZS1zcGFjZTpub3dyYXB9LmxvZ297d2lkdGg6MzRweDtoZWlnaHQ6MzRweDtib3JkZXItcmFkaXVzOjhweDtiYWNrZ3JvdW5kOmxpbmVhci1ncmFkaWVudCgxNDVkZWcsIzI1MjM2YSwjNTk2OWQ2KTtjb2xvcjp3aGl0ZTt0ZXh0LWFsaWduOmNlbnRlcjtmb250LXNpemU6MjZweDtsaW5lLWhlaWdodDozMnB4fS5jcnVtYntkaXNwbGF5OmZsZXg7YWxpZ24taXRlbXM6Y2VudGVyO2dhcDoxNnB4O2ZvbnQtc2l6ZToxNXB4fS5jcnVtYiBie2ZvbnQtd2VpZ2h0OjQwMDtjb2xvcjojNDA5ZWZmfS5zbGFzaHtjb2xvcjojYzBjNGNjfS5hdmF0YXJ7bWFyZ2luLWxlZnQ6YXV0bztiYWNrZ3JvdW5kOiM2NWQ0ZDA7Ym9yZGVyLXJhZGl1czoxMHB4O3BhZGRpbmc6NHB4IDEzcHg7Y29sb3I6I2ZmZjtmb250LXNpemU6MjNweH0uc2hlbGx7ZGlzcGxheTpmbGV4O2hlaWdodDpjYWxjKDEwMHZoIC0gNjBweCl9LnNpZGViYXJ7d2lkdGg6MjEwcHg7ZmxleC1zaHJpbms6MDtiYWNrZ3JvdW5kOiMzMjQzNTY7Y29sb3I6I2JjYzdkMztvdmVyZmxvdzphdXRvfS5uYXYtaXRlbXtoZWlnaHQ6NTNweDtkaXNwbGF5OmZsZXg7YWxpZ24taXRlbXM6Y2VudGVyO3BhZGRpbmc6MCAzMHB4O2dhcDoxMnB4O2ZvbnQtc2l6ZToxNXB4O3doaXRlLXNwYWNlOm5vd3JhcH0ubmF2LWl0ZW0uc3Vie3BhZGRpbmctbGVmdDo2MHB4fS5uYXYtaXRlbS5hY3RpdmV7YmFja2dyb3VuZDojMDA5YjhkO2NvbG9yOndoaXRlfS5jaGV2e21hcmdpbi1sZWZ0OmF1dG87Zm9udC1zaXplOjEycHh9Lndvcmt7ZmxleDoxO21pbi13aWR0aDowO292ZXJmbG93OmF1dG99LnRhYnN7aGVpZ2h0OjM1cHg7YmFja2dyb3VuZDojZmZmO2Rpc3BsYXk6ZmxleDthbGlnbi1pdGVtczpjZW50ZXI7Z2FwOjVweDtwYWRkaW5nOjNweCAxNXB4O3doaXRlLXNwYWNlOm5vd3JhcDtvdmVyZmxvdzpoaWRkZW47Ym9yZGVyLWJvdHRvbToxcHggc29saWQgI2Q4ZGNlN30udGFie3BhZGRpbmc6MnB4IDEwcHg7Ym9yZGVyOjFweCBzb2xpZCAjZDhkY2U3O2NvbG9yOiM4YzkwOWI7Zm9udC1zaXplOjEzcHh9LnRhYi5hY3RpdmV7YmFja2dyb3VuZDojNDJiOTgzO2JvcmRlci1jb2xvcjojNDJiOTgzO2NvbG9yOiNmZmZ9LmNvbnRlbnR7cGFkZGluZzoyMHB4fS5lbnZ7ZGlzcGxheTpmbGV4O21hcmdpbi1ib3R0b206MTVweH0uZW52IHNwYW57cGFkZGluZzo3cHggMjBweDtib3JkZXI6MXB4IHNvbGlkIHZhcigtLWxpbmUpO2JhY2tncm91bmQ6I2ZmZjtjb2xvcjojOTA5Mzk5fS5lbnYgc3BhbjpmaXJzdC1jaGlsZHtiYWNrZ3JvdW5kOnZhcigtLWJsdWUpO2NvbG9yOndoaXRlO2JvcmRlci1jb2xvcjp2YXIoLS1ibHVlKTtib3JkZXItcmFkaXVzOjRweCAwIDAgNHB4fS5lbnYgc3BhbjpsYXN0LWNoaWxke2JvcmRlci1yYWRpdXM6MCA0cHggNHB4IDB9LmZpbHRlcnN7ZGlzcGxheTpmbGV4O2dhcDoxMHB4O21hcmdpbi1ib3R0b206MjBweDthbGlnbi1pdGVtczpjZW50ZXJ9LmZpbHRlcnMgaW5wdXQsLmZpbHRlcnMgc2VsZWN0e2hlaWdodDo0MHB4O21pbi13aWR0aDowO2ZsZXg6MX0uZmlsdGVycyBidXR0b257aGVpZ2h0OjQwcHg7d2hpdGUtc3BhY2U6bm93cmFwfS5maWx0ZXJzIGJ1dHRvbjpkaXNhYmxlZHtvcGFjaXR5OjF9LmZpbHRlcnMgaW5wdXQ6ZGlzYWJsZWQsLmZpbHRlcnMgc2VsZWN0OmRpc2FibGVke29wYWNpdHk6MTstd2Via2l0LXRleHQtZmlsbC1jb2xvcjojOTA5Mzk5fS5maWx0ZXJzIC5hZGR7bWFyZ2luLWxlZnQ6MjBweDttYXJnaW4tcmlnaHQ6MTglfWlucHV0LHNlbGVjdCx0ZXh0YXJlYXtib3JkZXI6MXB4IHNvbGlkIHZhcigtLWxpbmUpO2JvcmRlci1yYWRpdXM6NHB4O2NvbG9yOiM2MDYyNjY7YmFja2dyb3VuZDojZmZmO3BhZGRpbmc6OHB4IDEycHg7d2lkdGg6MTAwJTt0cmFuc2l0aW9uOmJvcmRlci1jb2xvciAuMTVzfWlucHV0OmhvdmVyLHNlbGVjdDpob3Zlcix0ZXh0YXJlYTpob3Zlcntib3JkZXItY29sb3I6I2I0YmFjNH1pbnB1dDpmb2N1cyxzZWxlY3Q6Zm9jdXMsdGV4dGFyZWE6Zm9jdXN7Ym9yZGVyLWNvbG9yOnZhcigtLWJsdWUpO291dGxpbmU6bm9uZX1pbnB1dDo6cGxhY2Vob2xkZXIsdGV4dGFyZWE6OnBsYWNlaG9sZGVye2NvbG9yOiNiOWJlYzl9dGV4dGFyZWF7cmVzaXplOnZlcnRpY2FsO21pbi1oZWlnaHQ6NzZweH1pbnB1dFt0eXBlPWNoZWNrYm94XSxpbnB1dFt0eXBlPXJhZGlvXXt3aWR0aDoxNnB4O2hlaWdodDoxNnB4O2FjY2VudC1jb2xvcjp2YXIoLS1ibHVlKTtwYWRkaW5nOjA7bWFyZ2luOjB9aW5wdXRbdHlwZT1yYW5nZV17cGFkZGluZzowO2FjY2VudC1jb2xvcjp2YXIoLS1ibHVlKTtib3JkZXI6MH1pbnB1dFtyZWFkb25seV17YmFja2dyb3VuZDojZjVmN2ZhO2NvbG9yOiM5MDkzOTl9LnRhYmxlLXdyYXB7YmFja2dyb3VuZDp3aGl0ZTtib3JkZXItcmFkaXVzOjlweDtvdmVyZmxvdzpoaWRkZW47bWluLWhlaWdodDpjYWxjKDEwMHZoIC0gMjg1cHgpfXRhYmxle2JvcmRlci1jb2xsYXBzZTpjb2xsYXBzZTt3aWR0aDoxMDAlO3RhYmxlLWxheW91dDpmaXhlZDt0ZXh0LWFsaWduOmxlZnR9dGh7YmFja2dyb3VuZDojZWJlY2YyO2NvbG9yOiM5MDkzOTk7Zm9udC13ZWlnaHQ6NDAwO2hlaWdodDo0NXB4O3RleHQtYWxpZ246Y2VudGVyO2JvcmRlci1yaWdodDoxcHggc29saWQgI2UzZTVlY310ZHtwYWRkaW5nOjE2cHggOHB4O2JvcmRlci1ib3R0b206MXB4IHNvbGlkICNlYmVlZjU7dGV4dC1hbGlnbjpjZW50ZXI7d29yZC1icmVhazpicmVhay13b3JkfXRkLnRpdGxlLWNlbGx7dGV4dC1hbGlnbjpsZWZ0O2NvbG9yOiM1MTU4Njd9LmVtcHR5e2hlaWdodDpjYWxjKDEwMHZoIC0gMzMwcHgpO2Rpc3BsYXk6ZmxleDthbGlnbi1pdGVtczpjZW50ZXI7anVzdGlmeS1jb250ZW50OmNlbnRlcjtjb2xvcjojYTZhOWFkfS5wYWdpbmF0aW9ue3BhZGRpbmctdG9wOjE4cHg7ZGlzcGxheTpmbGV4O2FsaWduLWl0ZW1zOmNlbnRlcjtnYXA6MThweDtjb2xvcjojOTA5Mzk5fS5wYWdpbmF0aW9uIHNwYW4ucGFnZXtwYWRkaW5nOjNweCAxNHB4O2JhY2tncm91bmQ6d2hpdGU7Ym9yZGVyOjFweCBzb2xpZCB2YXIoLS1saW5lKTtib3JkZXItcmFkaXVzOjNweH0uc3RhdHVze2Rpc3BsYXk6aW5saW5lLWJsb2NrO2JvcmRlci1yYWRpdXM6NHB4O2JhY2tncm91bmQ6I2VjZjVmZjtjb2xvcjojNDA5ZWZmO3BhZGRpbmc6MnB4IDlweH0uc3RhdHVzLmRyYWZ0e2NvbG9yOiM5MDkzOTk7YmFja2dyb3VuZDojZjRmNGY1fWRpYWxvZ3tib3JkZXI6MDtwYWRkaW5nOjA7Ym9yZGVyLXJhZGl1czo4cHg7d2lkdGg6bWluKDExMzBweCxjYWxjKDEwMHZ3IC0gNDBweCkpO21heC13aWR0aDpub25lO21heC1oZWlnaHQ6bm9uZTtoZWlnaHQ6bWluKDg1MHB4LGNhbGMoMTAwZHZoIC0gNDhweCkpO2JveC1zaGFkb3c6MCAxNXB4IDYwcHggIzEzMjUzYzMzO2NvbG9yOnZhcigtLXRleHQpO292ZXJmbG93OmhpZGRlbn1kaWFsb2c6OmJhY2tkcm9we2JhY2tncm91bmQ6IzE1MjEzMjgwfS5tb2RhbHtoZWlnaHQ6MTAwJTtkaXNwbGF5OmZsZXg7ZmxleC1kaXJlY3Rpb246Y29sdW1ufS5tb2RhbC1oZWFke3BhZGRpbmc6MjBweCAyNnB4IDE3cHg7Ym9yZGVyLWJvdHRvbToxcHggc29saWQgI2ViZWVmNTtkaXNwbGF5OmZsZXg7anVzdGlmeS1jb250ZW50OnNwYWNlLWJldHdlZW47YWxpZ24taXRlbXM6ZmxleC1zdGFydH0ubW9kYWwtaGVhZCBoMXtmb250LXNpemU6MTlweDtmb250LXdlaWdodDo1MDA7Y29sb3I6IzMwMzEzMzttYXJnaW46MCAwIDNweH0uc3VidGl0bGV7Zm9udC1zaXplOjEzcHg7Y29sb3I6IzkwOTM5OX0uY2xvc2V7Zm9udC1zaXplOjI0cHg7cGFkZGluZzowIDRweDtib3JkZXI6MDtsaW5lLWhlaWdodDoxO2JhY2tncm91bmQ6bm9uZTtjb2xvcjojOTA5Mzk5fS5zdGVwc3tkaXNwbGF5OmZsZXg7cGFkZGluZzoyMXB4IDI2cHggMjBweDtib3JkZXItYm90dG9tOjFweCBzb2xpZCAjZWJlZWY1O2JhY2tncm91bmQ6I2ZmZn0uc3RlcHtmbGV4OjE7ZGlzcGxheTpmbGV4O2FsaWduLWl0ZW1zOmNlbnRlcjtnYXA6N3B4O2ZvbnQtc2l6ZToxM3B4O3Bvc2l0aW9uOnJlbGF0aXZlO2NvbG9yOiNhMGE0YWN9LnN0ZXA6YWZ0ZXJ7Y29udGVudDonJztoZWlnaHQ6MXB4O2JhY2tncm91bmQ6I2U0ZTdlZDtmbGV4OjE7bWFyZ2luLXJpZ2h0OjEwcHh9LnN0ZXA6bGFzdC1jaGlsZHtmbGV4OjAgMCBhdXRvfS5zdGVwOmxhc3QtY2hpbGQ6YWZ0ZXJ7ZGlzcGxheTpub25lfS5zdGVwIGl7Zm9udC1zdHlsZTpub3JtYWw7Ym9yZGVyOjFweCBzb2xpZCAjZGNkZmU2O2JvcmRlci1yYWRpdXM6NTAlO3dpZHRoOjI0cHg7aGVpZ2h0OjI0cHg7ZGlzcGxheTpncmlkO3BsYWNlLWl0ZW1zOmNlbnRlcjtmbGV4LXNocmluazowO2ZvbnQtc2l6ZToxMnB4fS5zdGVwLmN1cnJlbnR7Y29sb3I6dmFyKC0tYmx1ZSk7Zm9udC13ZWlnaHQ6NjAwfS5zdGVwLmN1cnJlbnQgaXtiYWNrZ3JvdW5kOnZhcigtLWJsdWUpO2JvcmRlci1jb2xvcjp2YXIoLS1ibHVlKTtjb2xvcjojZmZmfS5zdGVwLmRvbmV7Y29sb3I6IzQzOWY4OH0uc3RlcC5kb25lIGl7Ym9yZGVyLWNvbG9yOiM5OGNmYmY7YmFja2dyb3VuZDojZjBmYWY3fS5ib2R5e2Rpc3BsYXk6ZmxleDtmbGV4OjE7bWluLWhlaWdodDowO292ZXJmbG93OmF1dG87YmFja2dyb3VuZDojZmZmfS5tYWluLWZvcm17cGFkZGluZzoyNHB4IDMwcHg7ZmxleDoxO21pbi13aWR0aDowfS5zaWRlLXN1bW1hcnl7d2lkdGg6MjQ4cHg7ZmxleC1zaHJpbms6MDtiYWNrZ3JvdW5kOiNmYWZiZmQ7Ym9yZGVyLWxlZnQ6MXB4IHNvbGlkICNlYmVlZjU7cGFkZGluZzoyNHB4IDIwcHh9LnNpZGUtc3VtbWFyeSBoM3ttYXJnaW46MCAwIDE2cHg7Zm9udC1zaXplOjE0cHg7Zm9udC13ZWlnaHQ6NTAwO2NvbG9yOiMzMDMxMzN9LnN1bW1hcnktcm93e21hcmdpbi1ib3R0b206MThweH0uc3VtbWFyeS1yb3cgc21hbGx7ZGlzcGxheTpibG9jaztjb2xvcjojOTA5Mzk5O2ZvbnQtc2l6ZToxMnB4O21hcmdpbi1ib3R0b206NHB4fS5zdW1tYXJ5LXJvdyBkaXZ7Zm9udC1zaXplOjEzcHg7d29yZC1icmVhazpicmVhay13b3JkfS5zaWRlLXJ1bGV7Ym9yZGVyLXRvcDoxcHggc29saWQgI2U4ZWJmMDtwYWRkaW5nLXRvcDoxNHB4O2NvbG9yOiM5MDkzOTk7Zm9udC1zaXplOjEycHg7bGluZS1oZWlnaHQ6MS44fS5zZWN0aW9uLXRpdGxle2NvbG9yOiMzMDMxMzM7Zm9udC1zaXplOjE3cHg7Zm9udC13ZWlnaHQ6NTAwO21hcmdpbjowIDAgNHB4fS5zZWN0aW9uLWRlc2N7Y29sb3I6IzkwOTM5OTtmb250LXNpemU6MTNweDttYXJnaW46MCAwIDIycHh9LmdyaWR7ZGlzcGxheTpncmlkO2dyaWQtdGVtcGxhdGUtY29sdW1uczoxZnIgMWZyO2dhcDoxOHB4IDIycHh9LmZpZWxke21pbi13aWR0aDowfS5maWVsZC5mdWxse2dyaWQtY29sdW1uOjEvLTF9LmZpZWxkPmxhYmVse2Rpc3BsYXk6YmxvY2s7bWFyZ2luLWJvdHRvbTo3cHg7Y29sb3I6IzYwNjI2Nn0ucmVxdWlyZWQ6YmVmb3Jle2NvbnRlbnQ6JyonO2NvbG9yOiNmNTZjNmM7bWFyZ2luLXJpZ2h0OjRweH0uaGVscHtmb250LXNpemU6MTJweDtjb2xvcjojOTA5Mzk5O21hcmdpbi10b3A6NXB4O2xpbmUtaGVpZ2h0OjEuNn0ubm90aWNle2JvcmRlci1yYWRpdXM6NHB4O3BhZGRpbmc6MTBweCAxM3B4O2JhY2tncm91bmQ6I2VjZjVmZjtjb2xvcjojNjM4M2E0O2ZvbnQtc2l6ZToxM3B4O2xpbmUtaGVpZ2h0OjEuODttYXJnaW4tYm90dG9tOjIwcHg7ZGlzcGxheTpmbGV4O2dhcDo4cHh9Lm5vdGljZSBzdHJvbmd7Y29sb3I6IzQwOWVmZjtmb250LXdlaWdodDo1MDB9Lm5vdGljZS55ZWxsb3d7YmFja2dyb3VuZDojZmRmNmVjO2NvbG9yOiNiMTg1NDZ9LmNob2ljZXN7ZGlzcGxheTpmbGV4O2dhcDoxOXB4O2ZsZXgtd3JhcDp3cmFwO21pbi1oZWlnaHQ6MzhweDthbGlnbi1pdGVtczpjZW50ZXJ9LmNob2ljZXMgbGFiZWx7ZGlzcGxheTpmbGV4O2dhcDo3cHg7YWxpZ24taXRlbXM6Y2VudGVyO2N1cnNvcjpwb2ludGVyfS5waWxse2Rpc3BsYXk6aW5saW5lLWJsb2NrO2JhY2tncm91bmQ6I2VjZjVmZjtjb2xvcjojNDA5ZWZmO2JvcmRlcjoxcHggc29saWQgI2Q5ZWNmZjtib3JkZXItcmFkaXVzOjRweDtwYWRkaW5nOjNweCAxMHB4O21hcmdpbi1yaWdodDo2cHg7bWFyZ2luLWJvdHRvbTo1cHg7Zm9udC1zaXplOjEzcHh9LmNhcmR7Ym9yZGVyOjFweCBzb2xpZCAjZTRlN2VkO2JvcmRlci1yYWRpdXM6NXB4O3BhZGRpbmc6MTZweDttYXJnaW4tYm90dG9tOjE2cHh9LmNhcmQtaGVhZHtkaXNwbGF5OmZsZXg7anVzdGlmeS1jb250ZW50OnNwYWNlLWJldHdlZW47YWxpZ24taXRlbXM6Y2VudGVyO2NvbG9yOiMzMDMxMzM7bWFyZ2luLWJvdHRvbToxNHB4O2ZvbnQtd2VpZ2h0OjUwMH0uY2FyZC1oZWFkIC5sZXR0ZXJ7ZGlzcGxheTppbmxpbmUtZ3JpZDtwbGFjZS1pdGVtczpjZW50ZXI7YmFja2dyb3VuZDojZWNmNWZmO2NvbG9yOiM0MDllZmY7Ym9yZGVyLXJhZGl1czo0cHg7d2lkdGg6MjVweDtoZWlnaHQ6MjVweDttYXJnaW4tcmlnaHQ6OHB4fS5jYXJkLWhlYWQgLmxldHRlci5ie2JhY2tncm91bmQ6I2VjZmFmNDtjb2xvcjojNDBhYTgzfS5zdWZmaXh7ZGlzcGxheTpmbGV4O2FsaWduLWl0ZW1zOmNlbnRlcn0uc3VmZml4IGlucHV0e2JvcmRlci1yYWRpdXM6NHB4IDAgMCA0cHh9LnN1ZmZpeCBzcGFue2JhY2tncm91bmQ6I2Y1ZjdmYTtib3JkZXI6MXB4IHNvbGlkIHZhcigtLWxpbmUpO2JvcmRlci1sZWZ0OjA7cGFkZGluZzo4cHggMTNweDtib3JkZXItcmFkaXVzOjAgNHB4IDRweCAwO2NvbG9yOiM5MDkzOTl9LmNvdmVyYWdle2Rpc3BsYXk6ZmxleDthbGlnbi1pdGVtczpjZW50ZXI7Z2FwOjIwcHh9LmNvdmVyYWdlIGlucHV0W3R5cGU9cmFuZ2Vde2ZsZXg6MX0uY292ZXJhZ2UgLnN1ZmZpeHt3aWR0aDoxMTVweH0uYmFye2Rpc3BsYXk6ZmxleDtoZWlnaHQ6MTJweDtvdmVyZmxvdzpoaWRkZW47Ym9yZGVyLXJhZGl1czozcHg7bWFyZ2luOjE4cHggMCA5cHg7YmFja2dyb3VuZDojZTRlN2VkfS5iYXIgZGl2e3RyYW5zaXRpb246d2lkdGggLjE1c30ubGVnZW5ke2Rpc3BsYXk6ZmxleDtnYXA6MTZweDtmb250LXNpemU6MTJweDtjb2xvcjojOTA5Mzk5O2ZsZXgtd3JhcDp3cmFwfS5sZWdlbmQgc3BhbjpiZWZvcmV7Y29udGVudDonJztkaXNwbGF5OmlubGluZS1ibG9jazt3aWR0aDo4cHg7aGVpZ2h0OjhweDtib3JkZXItcmFkaXVzOjJweDtiYWNrZ3JvdW5kOnZhcigtLWMpO21hcmdpbi1yaWdodDo2cHh9LnNwbGl0LWlucHV0c3tkaXNwbGF5OmdyaWQ7Z3JpZC10ZW1wbGF0ZS1jb2x1bW5zOjFmciAxZnI7Z2FwOjIwcHh9LmNvbmZpZy1wcmV2aWV3e21hcmdpbi10b3A6MTBweDtiYWNrZ3JvdW5kOiNmNmY4ZmI7cGFkZGluZzoxMHB4IDEycHg7Zm9udC1zaXplOjEzcHg7Y29sb3I6IzkwOTM5OTtib3JkZXItcmFkaXVzOjRweH0uY29uZmlnLXByZXZpZXcgYntmb250LXdlaWdodDo0MDA7Y29sb3I6IzYwNjI2Nn0ubWluaS1ncmlke2Rpc3BsYXk6Z3JpZDtncmlkLXRlbXBsYXRlLWNvbHVtbnM6MWZyIDFmcjtnYXA6OHB4IDIwcHh9LnJ1bGUtbGlzdHtmb250LXNpemU6MTNweDtjb2xvcjojOTA5Mzk5O21hcmdpbjoxMnB4IDAgMDtwYWRkaW5nLWxlZnQ6MThweH0ucnVsZS1saXN0IGxpe21hcmdpbjo0cHggMH1kZXRhaWxze21hcmdpbi10b3A6MjBweDtib3JkZXItdG9wOjFweCBzb2xpZCAjZWJlZWY1O3BhZGRpbmctdG9wOjE0cHh9c3VtbWFyeXtjdXJzb3I6cG9pbnRlcjtjb2xvcjojNDA5ZWZmO2ZvbnQtc2l6ZToxM3B4fS5mb290ZXJ7Ym9yZGVyLXRvcDoxcHggc29saWQgI2ViZWVmNTtwYWRkaW5nOjE2cHggMjVweDtkaXNwbGF5OmZsZXg7YWxpZ24taXRlbXM6Y2VudGVyO2dhcDoxMHB4O2JhY2tncm91bmQ6I2ZmZn0uZm9vdGVyIC5mb290bm90ZXtjb2xvcjojOTA5Mzk5O2ZvbnQtc2l6ZToxMnB4O21hcmdpbi1yaWdodDphdXRvfS5mb290ZXIgYnV0dG9ue21pbi13aWR0aDo4OHB4fS5lcnJvcntkaXNwbGF5Om5vbmU7Ym9yZGVyOjFweCBzb2xpZCAjZmJjNGM0O2NvbG9yOiNlNjVkNWQ7YmFja2dyb3VuZDojZmVmMGYwO3BhZGRpbmc6OHB4IDEzcHg7Ym9yZGVyLXJhZGl1czo0cHg7bWFyZ2luLWJvdHRvbToxNnB4O2ZvbnQtc2l6ZToxM3B4fS5lcnJvci52aXNpYmxle2Rpc3BsYXk6YmxvY2t9LmludmFsaWR7Ym9yZGVyLWNvbG9yOiNmNTZjNmMhaW1wb3J0YW50fS5yZXZpZXctYmxvY2t7Ym9yZGVyOjFweCBzb2xpZCAjZTRlN2VkO2JvcmRlci1yYWRpdXM6NXB4O21hcmdpbi1ib3R0b206MTNweDtvdmVyZmxvdzpoaWRkZW59LnJldmlldy1oZWFke2Rpc3BsYXk6ZmxleDthbGlnbi1pdGVtczpjZW50ZXI7anVzdGlmeS1jb250ZW50OnNwYWNlLWJldHdlZW47cGFkZGluZzo4cHggMTRweDtiYWNrZ3JvdW5kOiNmN2Y5ZmM7Y29sb3I6IzMwMzEzMztmb250LXNpemU6MTRweH0ucmV2aWV3LWJvZHl7cGFkZGluZzoxMnB4IDE0cHg7ZGlzcGxheTpncmlkO2dyaWQtdGVtcGxhdGUtY29sdW1uczoxMDBweCAxZnI7Z2FwOjhweCAxMHB4O2ZvbnQtc2l6ZToxM3B4fS5yZXZpZXctYm9keSBkdHtjb2xvcjojOTA5Mzk5fS5yZXZpZXctYm9keSBkZHttYXJnaW46MDt3b3JkLWJyZWFrOmJyZWFrLXdvcmR9LmNoZWNrLXJvd3tkaXNwbGF5OmZsZXg7Z2FwOjlweDthbGlnbi1pdGVtczpmbGV4LXN0YXJ0O2ZvbnQtc2l6ZToxM3B4O21hcmdpbi10b3A6MThweH0uY2hlY2stcm93IGlucHV0e21hcmdpbi10b3A6M3B4O2ZsZXgtc2hyaW5rOjB9LnRvYXN0e3Bvc2l0aW9uOmZpeGVkO2xlZnQ6NTAlO3RvcDoyMnB4O3RyYW5zZm9ybTp0cmFuc2xhdGVYKC01MCUpO3otaW5kZXg6MTA7cGFkZGluZzoxMnB4IDIzcHg7YmFja2dyb3VuZDojZjBmOWViO2JvcmRlcjoxcHggc29saWQgI2MyZTdiMDtjb2xvcjojNjdhNzRmO2JvcmRlci1yYWRpdXM6NXB4O2JveC1zaGFkb3c6MCA0cHggMjBweCAjMDAwMTtkaXNwbGF5Om5vbmV9LnRvYXN0LnNob3d7ZGlzcGxheTpibG9ja30ucGFyYW1ze2ZvbnQtc2l6ZToxMnB4O2JvcmRlci1jb2xsYXBzZTpjb2xsYXBzZTt0YWJsZS1sYXlvdXQ6YXV0b30ucGFyYW1zIHRke3RleHQtYWxpZ246bGVmdDtwYWRkaW5nOjdweCA5cHh9LnBhcmFtcyB0aHt0ZXh0LWFsaWduOmxlZnQ7cGFkZGluZzo1cHggOXB4O2hlaWdodDphdXRvO2JhY2tncm91bmQ6I2Y1ZjdmYX0ucGFyYW1zIGNvZGV7Zm9udC1zaXplOjEycHh9LnN1YmhlYWRpbmd7bWFyZ2luOjIycHggMCAxMnB4O2ZvbnQtc2l6ZToxNHB4O2NvbG9yOiMzMDMxMzN9LnByb3RvdHlwZXtmb250LXNpemU6MTJweDtjb2xvcjojYTVhOWIyO21hcmdpbi1sZWZ0OmF1dG99LnJldmlldy1vbmx5e2NvbG9yOiM5MDkzOTk7Zm9udC1zaXplOjEycHh9IEBtZWRpYShtaW4td2lkdGg6MTcwMHB4KXsuc2lkZWJhcnt3aWR0aDoyNDhweH0uYnJhbmR7d2lkdGg6MjA4cHh9Lm5hdi1pdGVte2hlaWdodDo1OXB4fS5jb250ZW50e3BhZGRpbmc6MjRweH0udG9wYmFye2hlaWdodDo2MHB4fS5maWx0ZXJzIGlucHV0LC5maWx0ZXJzIHNlbGVjdHtoZWlnaHQ6NDZweH0uZmlsdGVycyBidXR0b257aGVpZ2h0OjQ2cHh9fUBtZWRpYShtYXgtd2lkdGg6MTAwMHB4KXsuc2lkZS1zdW1tYXJ5e2Rpc3BsYXk6bm9uZX0uZmlsdGVycyAuYWRke21hcmdpbi1yaWdodDowO21hcmdpbi1sZWZ0OjB9LnNpZGViYXJ7d2lkdGg6MTgwcHh9Lm5hdi1pdGVte3BhZGRpbmctbGVmdDoyMnB4fS5uYXYtaXRlbS5zdWJ7cGFkZGluZy1sZWZ0OjQzcHh9LmNydW1ie2dhcDo4cHh9LnByb3RvdHlwZXtkaXNwbGF5Om5vbmV9LnN0ZXB7Zm9udC1zaXplOjEycHg7Z2FwOjRweH0uc3RlcDphZnRlcnttYXJnaW4tcmlnaHQ6NHB4fX1AbWVkaWEobWF4LXdpZHRoOjY1MHB4KXsuc2lkZWJhcntkaXNwbGF5Om5vbmV9LmJyYW5ke3dpZHRoOmF1dG99LmNydW1ie2Rpc3BsYXk6bm9uZX0uY29udGVudHtwYWRkaW5nOjEycHh9LmZpbHRlcnN7ZmxleC13cmFwOndyYXB9LmZpbHRlcnMgaW5wdXQsLmZpbHRlcnMgc2VsZWN0e2ZsZXgtYmFzaXM6MjglfS50YWJsZS13cmFwe292ZXJmbG93OmF1dG99dGFibGV7bWluLXdpZHRoOjg1MHB4fWRpYWxvZ3t3aWR0aDpjYWxjKDEwMHZ3IC0gMTZweCk7aGVpZ2h0OmNhbGMoMTAwZHZoIC0gMTZweCl9LnN0ZXBze292ZXJmbG93OmF1dG87cGFkZGluZzoxNXB4O2dhcDoxMnB4fS5zdGVwe2ZsZXg6MCAwIGF1dG99LnN0ZXA6YWZ0ZXJ7ZGlzcGxheTpub25lfS5tYWluLWZvcm17cGFkZGluZzoyMHB4IDE2cHh9LmdyaWR7Z3JpZC10ZW1wbGF0ZS1jb2x1bW5zOjFmcn0uZmllbGQuZnVsbHtncmlkLWNvbHVtbjphdXRvfS5mb290ZXJ7cGFkZGluZzoxMnB4O2dhcDo2cHh9LmZvb3RlciBidXR0b257bWluLXdpZHRoOjA7cGFkZGluZzo5cHggMTNweH0uZm9vdGVyIC5mb290bm90ZXtkaXNwbGF5Om5vbmV9Lm1vZGFsLWhlYWR7cGFkZGluZzoxNnB4fS5zcGxpdC1pbnB1dHN7Z2FwOjEycHh9fQoubXVsdGktc2VsZWN0e3Bvc2l0aW9uOnJlbGF0aXZlO2JvcmRlci1yYWRpdXM6NHB4O291dGxpbmU6bm9uZX0ubXVsdGktc2VsZWN0LmludmFsaWR7b3V0bGluZToxcHggc29saWQgI2Y1NmM2Y30ubXVsdGktdHJpZ2dlcnt3aWR0aDoxMDAlO21pbi1oZWlnaHQ6NDBweDtwYWRkaW5nOjZweCAxMnB4O2Rpc3BsYXk6ZmxleDthbGlnbi1pdGVtczpjZW50ZXI7anVzdGlmeS1jb250ZW50OnNwYWNlLWJldHdlZW47Z2FwOjhweDt0ZXh0LWFsaWduOmxlZnQ7YmFja2dyb3VuZDojZmZmfS5tdWx0aS10cmlnZ2VyOmhvdmVyOm5vdCg6ZGlzYWJsZWQpe2JhY2tncm91bmQ6I2ZmZjtjb2xvcjojNjA2MjY2fS5tdWx0aS10cmlnZ2VyW2FyaWEtZXhwYW5kZWQ9dHJ1ZV17Ym9yZGVyLWNvbG9yOiM0MDllZmZ9Lm11bHRpLXRhZ3N7ZGlzcGxheTpmbGV4O2dhcDo1cHg7ZmxleC13cmFwOndyYXB9Lm11bHRpLXRhZ3tiYWNrZ3JvdW5kOiNlY2Y1ZmY7Y29sb3I6IzQwOWVmZjtib3JkZXI6MXB4IHNvbGlkICNkOWVjZmY7Ym9yZGVyLXJhZGl1czozcHg7cGFkZGluZzowIDdweDtmb250LXNpemU6MTNweH0ubXVsdGktcGxhY2Vob2xkZXJ7Y29sb3I6I2I5YmVjOX0ubXVsdGktYXJyb3d7Y29sb3I6IzkwOTM5OTt0cmFuc2l0aW9uOnRyYW5zZm9ybSAuMTVzO2ZvbnQtc2l6ZToxMnB4fS5tdWx0aS10cmlnZ2VyW2FyaWEtZXhwYW5kZWQ9dHJ1ZV0gLm11bHRpLWFycm93e3RyYW5zZm9ybTpyb3RhdGUoMTgwZGVnKX0ubXVsdGktb3B0aW9uc3twb3NpdGlvbjphYnNvbHV0ZTt0b3A6Y2FsYygxMDAlICsgNXB4KTtsZWZ0OjA7cmlnaHQ6MDtiYWNrZ3JvdW5kOndoaXRlO2JvcmRlcjoxcHggc29saWQgI2U0ZTdlZDtib3gtc2hhZG93OjAgNHB4IDE0cHggIzAwMDI7Ym9yZGVyLXJhZGl1czo0cHg7cGFkZGluZzo2cHg7ei1pbmRleDo1fS5tdWx0aS1vcHRpb25zW2hpZGRlbl17ZGlzcGxheTpub25lfS5tdWx0aS1vcHRpb25zIGxhYmVse2Rpc3BsYXk6ZmxleDthbGlnbi1pdGVtczpjZW50ZXI7Z2FwOjlweDtwYWRkaW5nOjlweCAxMHB4O2JvcmRlci1yYWRpdXM6M3B4O2N1cnNvcjpwb2ludGVyfS5tdWx0aS1vcHRpb25zIGxhYmVsOmhvdmVye2JhY2tncm91bmQ6I2Y1ZjdmYX0ubXVsdGktb3B0aW9ucyBsYWJlbDpoYXMoaW5wdXQ6Y2hlY2tlZCl7Y29sb3I6IzQwOWVmZjtiYWNrZ3JvdW5kOiNlY2Y1ZmZ9CgoKCmhlYWRlci50b3BiYXIsIGFzaWRlLnNpZGViYXIsIC50YWJzIHsgZGlzcGxheTogbm9uZSAhaW1wb3J0YW50OyB9Ci5zaGVsbCB7IGhlaWdodDogMTAwdmggIWltcG9ydGFudDsgbWluLWhlaWdodDogMTAwdmggIWltcG9ydGFudDsgfQptYWluLndvcmsgeyB3aWR0aDogMTAwJSAhaW1wb3J0YW50OyBoZWlnaHQ6IDEwMHZoICFpbXBvcnRhbnQ7IH0KLmNvbnRlbnQgeyBoZWlnaHQ6IDEwMCUgIWltcG9ydGFudDsgfQo8L3N0eWxlPjwvaGVhZD48Ym9keT4KPGhlYWRlciBjbGFzcz0idG9wYmFyIj48ZGl2IGNsYXNzPSJicmFuZCI+PHNwYW4gY2xhc3M9ImxvZ28iPuKYvjwvc3Bhbj7nhornjKvnnaHnnKDnrqHnkIblkI7lj7A8L2Rpdj48c3BhbiBzdHlsZT0iZm9udC1zaXplOjIycHg7Y29sb3I6IzMwMzEzMyI+4piwPC9zcGFuPjxkaXYgY2xhc3M9ImNydW1iIj7kuLvpobUgPHNwYW4gY2xhc3M9InNsYXNoIj4vPC9zcGFuPiDov5DokKXphY3nva4gPHNwYW4gY2xhc3M9InNsYXNoIj4vPC9zcGFuPiDotYTmupDkvY3phY3nva4gPHNwYW4gY2xhc3M9InNsYXNoIj4vPC9zcGFuPjxiPmFi5rWL6K+V6YWN572uPC9iPjwvZGl2PjxkaXYgY2xhc3M9ImF2YXRhciI+4pmfPC9kaXY+PC9oZWFkZXI+CjxkaXYgY2xhc3M9InNoZWxsIj48YXNpZGUgY2xhc3M9InNpZGViYXIiPjxkaXYgY2xhc3M9Im5hdi1pdGVtIj7imafjgIDnlKjmiLfliIbnvqTphY3nva48L2Rpdj48ZGl2IGNsYXNzPSJuYXYtaXRlbSI+4paj44CAU0tV6YWN572uPC9kaXY+PGRpdiBjbGFzcz0ibmF2LWl0ZW0iPuKWpOOAgOi1hOa6kOS9jemFjee9riA8c3BhbiBjbGFzcz0iY2hldiI+4oyDPC9zcGFuPjwvZGl2PjxkaXYgY2xhc3M9Im5hdi1pdGVtIHN1YiI+5bm/5ZGK6YWN572uPC9kaXY+PGRpdiBjbGFzcz0ibmF2LWl0ZW0gc3ViIGFjdGl2ZSI+YWLmtYvor5XphY3nva48L2Rpdj48ZGl2IGNsYXNzPSJuYXYtaXRlbSI+4pan44CAT0LphY3nva4gPHNwYW4gY2xhc3M9ImNoZXYiPuKMgzwvc3Bhbj48L2Rpdj48ZGl2IGNsYXNzPSJuYXYtaXRlbSBzdWIiPuaooeadv+mFjee9rjwvZGl2PjxkaXYgY2xhc3M9Im5hdi1pdGVtIHN1YiI+6K6i6ZiF6aG16YWN572uPC9kaXY+PGRpdiBjbGFzcz0ibmF2LWl0ZW0gc3ViIj7mjL3nlZnphY3nva48L2Rpdj48ZGl2IGNsYXNzPSJuYXYtaXRlbSBzdWIiPk9C6KeG6aKR6YWN572uPC9kaXY+PGRpdiBjbGFzcz0ibmF2LWl0ZW0gc3ViIj5PQuetlueVpemFjee9rjwvZGl2PjxkaXYgY2xhc3M9Im5hdi1pdGVtIj7imafjgIDorqLpmIXkuK3lv4MgPHNwYW4gY2xhc3M9ImNoZXYiPuKMgzwvc3Bhbj48L2Rpdj48ZGl2IGNsYXNzPSJuYXYtaXRlbSBzdWIiPuKZp+OAgOiuoumYheS4reW/g+mFjee9rjwvZGl2PjxkaXYgY2xhc3M9Im5hdi1pdGVtIHN1YiI+4pmn44CA6KGl5beuU0tV6YWN572uPC9kaXY+PGRpdiBjbGFzcz0ibmF2LWl0ZW0gc3ViIj7imafjgIDorqLpmIXkuK3lv4PmjL3nlZnphY3nva48L2Rpdj48ZGl2IGNsYXNzPSJuYXYtaXRlbSBzdWIiPuKZp+OAgGFi5a6e6aqM6YWN572uPC9kaXY+PC9hc2lkZT4KPG1haW4gY2xhc3M9IndvcmsiPjxkaXYgY2xhc3M9InRhYnMiPjxzcGFuIGNsYXNzPSJ0YWIgYWN0aXZlIj7il48gYWLmtYvor5XphY3nva4gw5c8L3NwYW4+PHNwYW4gY2xhc3M9InRhYiI+5bm/5ZGK6YWN572uIMOXPC9zcGFuPjxzcGFuIGNsYXNzPSJ0YWIiPuiuoumYhemhtemFjee9riDDlzwvc3Bhbj48c3BhbiBjbGFzcz0idGFiIj7mjL3nlZnphY3nva4gw5c8L3NwYW4+PHNwYW4gY2xhc3M9InRhYiI+T0Lop4bpopHphY3nva4gw5c8L3NwYW4+PHNwYW4gY2xhc3M9InRhYiI+5qih5p2/6YWN572uIMOXPC9zcGFuPjxzcGFuIGNsYXNzPSJ0YWIiPk9C562W55Wl6YWN572uIMOXPC9zcGFuPjwvZGl2PjxkaXYgY2xhc3M9ImNvbnRlbnQiPjxkaXYgY2xhc3M9ImVudiI+PHNwYW4+5q2j5byPPC9zcGFuPjxzcGFuPua1i+ivlShtaXJyb3IpPC9zcGFuPjwvZGl2PjxkaXYgY2xhc3M9ImZpbHRlcnMiPjxpbnB1dCBwbGFjZWhvbGRlcj0i6K+36L6T5YWlSUQiIGFyaWEtbGFiZWw9Iuetm+mAieWunumqjElEIiBkaXNhYmxlZD48c2VsZWN0IGFyaWEtbGFiZWw9IueKtuaAgeetm+mAiSIgZGlzYWJsZWQ+PG9wdGlvbj7ov5vooYw8L29wdGlvbj48L3NlbGVjdD48c2VsZWN0IGFyaWEtbGFiZWw9IuW5v+WRiuexu+Wei+etm+mAiSIgZGlzYWJsZWQ+PG9wdGlvbj7pgInmi6nlub/lkYrnsbvlnos8L29wdGlvbj48L3NlbGVjdD48YnV0dG9uIGNsYXNzPSJwcmltYXJ5IiBkaXNhYmxlZD7ijJUg5pCc57SiPC9idXR0b24+PGJ1dHRvbiBjbGFzcz0icHJpbWFyeSBhZGQiIGlkPSJhZGQiPuKKlSDmt7vliqA8L2J1dHRvbj48L2Rpdj48ZGl2IGNsYXNzPSJ0YWJsZS13cmFwIj48dGFibGU+PGNvbGdyb3VwPjxjb2wgc3R5bGU9IndpZHRoOjYlIj48Y29sIHN0eWxlPSJ3aWR0aDoxOCUiPjxjb2wgc3R5bGU9IndpZHRoOjklIj48Y29sIHN0eWxlPSJ3aWR0aDoxMSUiPjxjb2wgc3R5bGU9IndpZHRoOjExJSI+PGNvbCBzdHlsZT0id2lkdGg6OCUiPjxjb2wgc3R5bGU9IndpZHRoOjEyJSI+PGNvbCBzdHlsZT0id2lkdGg6MTMlIj48Y29sIHN0eWxlPSJ3aWR0aDo2JSI+PGNvbCBzdHlsZT0id2lkdGg6NiUiPjwvY29sZ3JvdXA+PHRoZWFkPjx0cj48dGg+SUQ8L3RoPjx0aD7moIfpopg8L3RoPjx0aD7lub/lkYrnsbvlnos8L3RoPjx0aD7nur/kuIpJRDwvdGg+PHRoPuWunumqjElEPC90aD48dGg+54q25oCBPC90aD48dGg+56We562WS0VZPC90aD48dGg+5Yib5bu65pe26Ze0PC90aD48dGg+546v5aKDPC90aD48dGg+5pON5L2cPC90aD48L3RyPjwvdGhlYWQ+PHRib2R5IGlkPSJyb3dzIj48L3Rib2R5PjwvdGFibGU+PGRpdiBjbGFzcz0iZW1wdHkiIGlkPSJlbXB0eSI+5pqC5peg5pWw5o2uPC9kaXY+PC9kaXY+PGRpdiBjbGFzcz0icGFnaW5hdGlvbiI+PHNwYW4gaWQ9InRvdGFsIj7lhbEgMCDmnaE8L3NwYW4+PHNwYW4gY2xhc3M9InBhZ2UiPjMw5p2hL+mhtSDvuYA8L3NwYW4+PHNwYW4+44CIPC9zcGFuPjxzcGFuIHN0eWxlPSJjb2xvcjojNDA5ZWZmIj4xPC9zcGFuPjxzcGFuPuOAiTwvc3Bhbj48c3Bhbj7liY3lvoDjgIA8c3BhbiBjbGFzcz0icGFnZSI+MTwvc3Bhbj7jgIDpobU8L3NwYW4+PHNwYW4gY2xhc3M9InByb3RvdHlwZSI+5Lqk5LqS5Y6f5Z6LIMK3IOaVsOaNruS7heS/neeVmeWcqOW9k+WJjemhtemdojwvc3Bhbj48L2Rpdj48L2Rpdj48L21haW4+PC9kaXY+CjxkaWFsb2cgaWQ9ImRpYWxvZyIgYXJpYS1sYWJlbGxlZGJ5PSJkaWFsb2ctdGl0bGUiPjxkaXYgY2xhc3M9Im1vZGFsIj48aGVhZGVyIGNsYXNzPSJtb2RhbC1oZWFkIj48ZGl2PjxoMSBpZD0iZGlhbG9nLXRpdGxlIj7mt7vliqAgQS9CIOWunumqjDwvaDE+PGRpdiBjbGFzcz0ic3VidGl0bGUiPuato+W8j+eOr+WigyA8c3BhbiBzdHlsZT0ibWFyZ2luOjAgN3B4O2NvbG9yOiNkY2RmZTYiPnw8L3NwYW4+IOagueaNrueUqOaIt+WIhuWxgu+8jOmFjee9ruW3ruW8guWMluWunumqjOetlueVpTwvZGl2PjwvZGl2PjxidXR0b24gY2xhc3M9ImNsb3NlIiBpZD0iY2xvc2UiIGFyaWEtbGFiZWw9IuWFs+mXreW8ueeqlyI+w5c8L2J1dHRvbj48L2hlYWRlcj48bmF2IGNsYXNzPSJzdGVwcyIgYXJpYS1sYWJlbD0i5Yib5bu65q2l6aqkIiBpZD0ic3RlcHMiPjwvbmF2PjxkaXYgY2xhc3M9ImJvZHkiIGlkPSJib2R5Ij48c2VjdGlvbiBjbGFzcz0ibWFpbi1mb3JtIj48ZGl2IGNsYXNzPSJlcnJvciIgaWQ9ImVycm9yIiByb2xlPSJhbGVydCI+PC9kaXY+PGZvcm0gaWQ9ImZvcm0iIG5vdmFsaWRhdGU+PC9mb3JtPjwvc2VjdGlvbj48YXNpZGUgY2xhc3M9InNpZGUtc3VtbWFyeSIgaWQ9InN1bW1hcnkiPjwvYXNpZGU+PC9kaXY+PGZvb3RlciBjbGFzcz0iZm9vdGVyIj48c3BhbiBjbGFzcz0iZm9vdG5vdGUiPumFjee9rumAiemhueS4uuekuuS+i+aVsOaNru+8jOS4jeW9seWTjee6v+S4iueUqOaItzwvc3Bhbj48YnV0dG9uIGlkPSJjYW5jZWwiPuWPlua2iDwvYnV0dG9uPjxidXR0b24gaWQ9ImRyYWZ0Ij7kv53lrZjojYnnqL88L2J1dHRvbj48YnV0dG9uIGlkPSJwcmV2Ij7kuIrkuIDmraU8L2J1dHRvbj48YnV0dG9uIGNsYXNzPSJwcmltYXJ5IiBpZD0ibmV4dCI+5LiL5LiA5q2lPC9idXR0b24+PC9mb290ZXI+PC9kaXY+PC9kaWFsb2c+PGRpdiBjbGFzcz0idG9hc3QiIGlkPSJ0b2FzdCIgcm9sZT0ic3RhdHVzIj48L2Rpdj4KPHNjcmlwdD4KY29uc3QgJD1pZD0+ZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoaWQpO2NvbnN0IGVzYz12PT5TdHJpbmcodj8/JycpLnJlcGxhY2UoL1smPD4iJ10vZyxjPT4oeycmJzonJmFtcDsnLCc8JzonJmx0OycsJz4nOicmZ3Q7JywnIic6JyZxdW90OycsIiciOicmIzM5Oyd9W2NdKSk7CmNvbnN0IG5hbWVzPVsn5Z+656GA5L+h5oGvJywn55uu5qCH5Lq6576kJywn5rWB6YeP5YiG57uEJywn562W55Wl6YWN572uJywn55Sf5pWI5pe26Ze0Jywn5oyH5qCH5LiK5oqlJywn5Y+R5biD6aKE6KeIJ107bGV0IHN0ZXA9MCxkPXt9LHJlY29yZHM9W10sZWRpdGluZz1udWxsLGRpcnR5PWZhbHNlOwpmdW5jdGlvbiBsb2NhbERhdGUodCl7cmV0dXJuIG5ldyBEYXRlKHQtbmV3IERhdGUodCkuZ2V0VGltZXpvbmVPZmZzZXQoKSo2MDAwMCkudG9JU09TdHJpbmcoKS5zbGljZSgwLDE2KX0KZnVuY3Rpb24gZGVmYXVsdHMoKXtyZXR1cm4ge25hbWU6JycscHVycG9zZTonJyxvd25lcjon5b2T5YmN566h55CG5ZGYJyxwb3NpdGlvbjonT0Lnu5PmnZ/kvJrlkZjpobUnLG5vdGU6JycsdmFsdWU6Wyfpq5jku7flgLwnXSxpbnRlbnQ6WyfkuK3mhI/lkJEnXSx1c2Vyczon6aaW5qyh5ZCv5Yqo5paw55So5oi3JyxtZW1iZXI6J+acqui0reS5sOS8muWRmCcscGxhdGZvcm06J0lPUycsY2hhbm5lbDon5YWo6YOo5rig6YGTJyxleGNsdWRlVGVzdDp0cnVlLGV4Y2x1ZGVTdGFmZjp0cnVlLGNvdmVyYWdlOjEwMCxhOjUwLGI6NTAsYU5hbWU6J+WvueeFp+e7hCcsYk5hbWU6J+WunumqjOe7hCcsY29uZmlnQTonU1VCLTAxMicsY29uZmlnQjonU1VCLTAxMycsZmFsbGJhY2s6J1NVQi0wMTInLHN0YXJ0TW9kZTon56uL5Y2z5ZCv5YqoJyxzdGFydDpsb2NhbERhdGUoRGF0ZS5ub3coKSszNjAwMDAwKSxlbmQ6bG9jYWxEYXRlKERhdGUubm93KCkrMTQqODY0MDAwMDApLHdpbmRvdzonNycsYWZ0ZXI6J+i3n+maj+iHs+inguWvn+eql+WPo+e7k+adnycsZW5kQ29uZmlnOidTVUItMDEyJyxrZXk6JycsbWV0cmljOifku5jotLnovazljJbnjocnLGNsaWNrOnRydWUscmV2ZW51ZTp0cnVlLHJldGVudGlvbjp0cnVlLHJlZnVuZDp0cnVlLGN1c3RvbTonJyxjb25maXJtZWQ6ZmFsc2V9O30KY29uc3Qgc2Vuc29yS2V5cz1bJ2FiX3Rlc3RfMDEnLCdhYl90ZXN0XzAyJywnYWJfdGVzdF8wMycsJ2FiX3Rlc3RfMDQnLCdhYl90ZXN0XzA1JywnYWJfdGVzdF8wNiddOwpmdW5jdGlvbiBzZW5zb3JLZXlTZWxlY3QoKXtyZXR1cm4gYDxzZWxlY3QgYXJpYS1sYWJlbD0i56We562W5a6e6aqMIEtFWSIgaWQ9ImtleSIgZGF0YS1rZXk9ImtleSI+PG9wdGlvbiB2YWx1ZT0iIiBkaXNhYmxlZCAke3NlbnNvcktleXMuaW5jbHVkZXMoZC5rZXkpPycnOidzZWxlY3RlZCd9Puivt+mAieaLqeS4iuaKpeWPguaVsDwvb3B0aW9uPiR7c2Vuc29yS2V5cy5tYXAoa2V5PT5gPG9wdGlvbiB2YWx1ZT0iJHtrZXl9IiAke2Qua2V5PT09a2V5PydzZWxlY3RlZCc6Jyd9PiR7a2V5fTwvb3B0aW9uPmApLmpvaW4oJycpfTwvc2VsZWN0PmA7fQpjb25zdCBjb25maWdzPXsnU1VCLTAxMic6e3RpdGxlOiflvZPliY3nur/kuIrkvJrlkZjpobUgVjEyJyxkZXNjOifmoIflh4bmnYPnm4rmlofmoYggwrcg5bm05bqm5Lya5ZGYIMKlMTk4Jyx2ZXJzaW9uOidWMTInLGtpbmQ6J+S8muWRmOi0reS5sOmhtSd9LCdTVUItMDEzJzp7dGl0bGU6J+edoeecoOadg+ebiuW8uuWMlueJiCBWMTMnLGRlc2M6J+eqgeWHuuS4quaAp+WMluedoeecoOaWueahiOOAgeedoeecoOaKpeWRiuadg+ebiiDCtyDlubTluqbkvJrlkZggwqUxOTgnLHZlcnNpb246J1YxMycsa2luZDon5Lya5ZGY6LSt5Lmw6aG1J30sJ1NVQi0wMTQnOnt0aXRsZTon566A5rSB5p2D55uK54mIIFYxNCcsZGVzYzon57K+566A5p2D55uK5YiX6KGo44CB5by65YyW5Li75oyJ6ZKuIMK3IOW5tOW6puS8muWRmCDCpTE5OCcsdmVyc2lvbjonVjE0JyxraW5kOifkvJrlkZjotK3kubDpobUnfX07CmZ1bmN0aW9uIGZpZWxkKGxhYmVsLGh0bWwscmVxdWlyZWQ9ZmFsc2UsZnVsbD1mYWxzZSxoZWxwPScnKXtyZXR1cm4gYDxkaXYgY2xhc3M9ImZpZWxkICR7ZnVsbD8nZnVsbCc6Jyd9Ij48bGFiZWwgJHtyZXF1aXJlZD8nY2xhc3M9InJlcXVpcmVkIic6Jyd9PiR7bGFiZWx9PC9sYWJlbD4ke2h0bWx9JHtoZWxwP2A8ZGl2IGNsYXNzPSJoZWxwIj4ke2hlbHB9PC9kaXY+YDonJ308L2Rpdj5gO30KZnVuY3Rpb24gaW5wdXQoa2V5LHBsYWNlaG9sZGVyPScnLHR5cGU9J3RleHQnLGV4dHJhPScnKXtyZXR1cm4gYDxpbnB1dCBhcmlhLWxhYmVsPSIke2VzYyhwbGFjZWhvbGRlcnx8a2V5KX0iIGlkPSIke2tleX0iIGRhdGEta2V5PSIke2tleX0iIHR5cGU9IiR7dHlwZX0iIHZhbHVlPSIke2VzYyhkW2tleV0pfSIgcGxhY2Vob2xkZXI9IiR7ZXNjKHBsYWNlaG9sZGVyKX0iICR7ZXh0cmF9PmA7fQpmdW5jdGlvbiBzZWxlY3Qoa2V5LG9wdGlvbnMpe3JldHVybiBgPHNlbGVjdCBhcmlhLWxhYmVsPSIke2VzYyhrZXkpfSIgaWQ9IiR7a2V5fSIgZGF0YS1rZXk9IiR7a2V5fSI+JHtvcHRpb25zLm1hcCh4PT5gPG9wdGlvbiAke2Rba2V5XT09PXg/J3NlbGVjdGVkJzonJ30+JHtlc2MoeCl9PC9vcHRpb24+YCkuam9pbignJyl9PC9zZWxlY3Q+YDt9CmZ1bmN0aW9uIHRpZXJWYWx1ZXModmFsdWUpe3JldHVybiBBcnJheS5pc0FycmF5KHZhbHVlKT92YWx1ZTp2YWx1ZT9bdmFsdWVdOltdO30KZnVuY3Rpb24gYXVkaWVuY2VMYWJlbChkYXRhPWQpe2NvbnN0IHBhcnQ9dmFsdWU9Pntjb25zdCB2YWx1ZXM9dGllclZhbHVlcyh2YWx1ZSk7cmV0dXJuIHZhbHVlcy5sZW5ndGg+MT8n77yIJyt2YWx1ZXMuam9pbignIOaIliAnKSsn77yJJzp2YWx1ZXNbMF18fCfmnKrpgInmi6knO307cmV0dXJuIHBhcnQoZGF0YS52YWx1ZSkrJyDkuJQgJytwYXJ0KGRhdGEuaW50ZW50KTt9CmZ1bmN0aW9uIHNlbGVjdGVkVGllclRhZ3Moa2V5KXtjb25zdCB2YWx1ZXM9dGllclZhbHVlcyhkW2tleV0pO3JldHVybiB2YWx1ZXMubGVuZ3RoP3ZhbHVlcy5tYXAodmFsdWU9PmA8c3BhbiBjbGFzcz0ibXVsdGktdGFnIj4ke2VzYyh2YWx1ZSl9PC9zcGFuPmApLmpvaW4oJycpOic8c3BhbiBjbGFzcz0ibXVsdGktcGxhY2Vob2xkZXIiPuivt+mAieaLqe+8iOWPr+WkmumAie+8iTwvc3Bhbj4nO30KZnVuY3Rpb24gbXVsdGlTZWxlY3Qoa2V5LG9wdGlvbnMsbGFiZWwpe2NvbnN0IHZhbHVlcz10aWVyVmFsdWVzKGRba2V5XSk7cmV0dXJuIGA8ZGl2IGNsYXNzPSJtdWx0aS1zZWxlY3QiIGlkPSIke2tleX0iIHRhYmluZGV4PSItMSI+PGJ1dHRvbiB0eXBlPSJidXR0b24iIGNsYXNzPSJtdWx0aS10cmlnZ2VyIiBkYXRhLXRvZ2dsZS10aWVyPSIke2tleX0iIGFyaWEtbGFiZWw9IiR7bGFiZWx9IiBhcmlhLWV4cGFuZGVkPSJmYWxzZSIgYXJpYS1jb250cm9scz0iJHtrZXl9LW9wdGlvbnMiPjxzcGFuIGNsYXNzPSJtdWx0aS10YWdzIiBpZD0iJHtrZXl9LXRhZ3MiPiR7c2VsZWN0ZWRUaWVyVGFncyhrZXkpfTwvc3Bhbj48c3BhbiBjbGFzcz0ibXVsdGktYXJyb3ciIGFyaWEtaGlkZGVuPSJ0cnVlIj7ijIQ8L3NwYW4+PC9idXR0b24+PGRpdiBjbGFzcz0ibXVsdGktb3B0aW9ucyIgaWQ9IiR7a2V5fS1vcHRpb25zIiByb2xlPSJncm91cCIgYXJpYS1sYWJlbD0iJHtsYWJlbH3pgInpobkiIGhpZGRlbj4ke29wdGlvbnMubWFwKG9wdGlvbj0+YDxsYWJlbD48aW5wdXQgdHlwZT0iY2hlY2tib3giIGRhdGEtdGllcj0iJHtrZXl9IiB2YWx1ZT0iJHtvcHRpb259IiAke3ZhbHVlcy5pbmNsdWRlcyhvcHRpb24pPydjaGVja2VkJzonJ30+PHNwYW4+JHtvcHRpb259PC9zcGFuPjwvbGFiZWw+YCkuam9pbignJyl9PC9kaXY+PC9kaXY+PGRpdiBjbGFzcz0iaGVscCI+5Y+v5aSa6YCJ77yM6Iez5bCR6YCJ5oup5LiA6aG5PC9kaXY+YDt9CmZ1bmN0aW9uIGNsb3NlVGllck1lbnVzKGV4Y2VwdD1udWxsKXtkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsKCcubXVsdGktdHJpZ2dlcicpLmZvckVhY2goYnV0dG9uPT57aWYoYnV0dG9uLmRhdGFzZXQudG9nZ2xlVGllciE9PWV4Y2VwdCl7YnV0dG9uLnNldEF0dHJpYnV0ZSgnYXJpYS1leHBhbmRlZCcsJ2ZhbHNlJyk7JChidXR0b24uZ2V0QXR0cmlidXRlKCdhcmlhLWNvbnRyb2xzJykpLmhpZGRlbj10cnVlO319KTt9CmRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJyxldmVudD0+e2NvbnN0IGJ1dHRvbj1ldmVudC50YXJnZXQuY2xvc2VzdCgnW2RhdGEtdG9nZ2xlLXRpZXJdJyk7aWYoYnV0dG9uKXtjb25zdCBrZXk9YnV0dG9uLmRhdGFzZXQudG9nZ2xlVGllcixleHBhbmQ9YnV0dG9uLmdldEF0dHJpYnV0ZSgnYXJpYS1leHBhbmRlZCcpIT09J3RydWUnO2Nsb3NlVGllck1lbnVzKGtleSk7YnV0dG9uLnNldEF0dHJpYnV0ZSgnYXJpYS1leHBhbmRlZCcsU3RyaW5nKGV4cGFuZCkpOyQoa2V5Kyctb3B0aW9ucycpLmhpZGRlbj0hZXhwYW5kO31lbHNlIGlmKCFldmVudC50YXJnZXQuY2xvc2VzdCgnLm11bHRpLXNlbGVjdCcpKWNsb3NlVGllck1lbnVzKCk7fSk7CmRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ2ZvY3VzaW4nLGV2ZW50PT57Y29uc3QgcGlja2VyPWV2ZW50LnRhcmdldC5jbG9zZXN0KCcubXVsdGktc2VsZWN0Jyk7Y2xvc2VUaWVyTWVudXMocGlja2VyPy5pZCk7fSk7CmRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLGV2ZW50PT57Y29uc3QgcGlja2VyPWV2ZW50LnRhcmdldC5jbG9zZXN0KCcubXVsdGktc2VsZWN0Jyk7aWYoIXBpY2tlcilyZXR1cm47Y29uc3QgYnV0dG9uPXBpY2tlci5xdWVyeVNlbGVjdG9yKCcubXVsdGktdHJpZ2dlcicpO2lmKGV2ZW50LmtleT09PSdFc2NhcGUnJiZidXR0b24uZ2V0QXR0cmlidXRlKCdhcmlhLWV4cGFuZGVkJyk9PT0ndHJ1ZScpe2V2ZW50LnByZXZlbnREZWZhdWx0KCk7ZXZlbnQuc3RvcFByb3BhZ2F0aW9uKCk7Y2xvc2VUaWVyTWVudXMoKTtidXR0b24uZm9jdXMoKTt9ZWxzZSBpZihldmVudC5rZXk9PT0nQXJyb3dEb3duJyYmZXZlbnQudGFyZ2V0PT09YnV0dG9uKXtldmVudC5wcmV2ZW50RGVmYXVsdCgpO2Nsb3NlVGllck1lbnVzKHBpY2tlci5pZCk7YnV0dG9uLnNldEF0dHJpYnV0ZSgnYXJpYS1leHBhbmRlZCcsJ3RydWUnKTskKHBpY2tlci5pZCsnLW9wdGlvbnMnKS5oaWRkZW49ZmFsc2U7cGlja2VyLnF1ZXJ5U2VsZWN0b3IoJ2lucHV0JykuZm9jdXMoKTt9fSx0cnVlKTsKCmZ1bmN0aW9uIHJhZGlvcyhrZXksb3B0cyl7cmV0dXJuIGA8ZGl2IGNsYXNzPSJjaG9pY2VzIj4ke29wdHMubWFwKHg9PmA8bGFiZWw+PGlucHV0IHR5cGU9InJhZGlvIiBuYW1lPSIke2tleX0iIGRhdGEta2V5PSIke2tleX0iIHZhbHVlPSIke3h9IiAke2Rba2V5XT09PXg/J2NoZWNrZWQnOicnfT4ke3h9PC9sYWJlbD5gKS5qb2luKCcnKX08L2Rpdj5gO30KZnVuY3Rpb24gY2hlY2soa2V5LGxhYmVsKXtyZXR1cm4gYDxsYWJlbD48aW5wdXQgdHlwZT0iY2hlY2tib3giIGRhdGEta2V5PSIke2tleX0iICR7ZFtrZXldPydjaGVja2VkJzonJ30+JHtsYWJlbH08L2xhYmVsPmA7fQpmdW5jdGlvbiBjb25maWdTZWxlY3Qoa2V5KXtyZXR1cm4gYDxzZWxlY3QgYXJpYS1sYWJlbD0iJHtrZXl9IiBpZD0iJHtrZXl9IiBkYXRhLWtleT0iJHtrZXl9Ij4ke09iamVjdC5lbnRyaWVzKGNvbmZpZ3MpLm1hcCgoW2lkLGNdKT0+YDxvcHRpb24gdmFsdWU9IiR7aWR9IiAke2Rba2V5XT09PWlkPydzZWxlY3RlZCc6Jyd9PiR7aWR9IMK3ICR7Yy50aXRsZX08L29wdGlvbj5gKS5qb2luKCcnKX08L3NlbGVjdD5gO30KZnVuY3Rpb24gcGFuZWxIZWFkaW5nKHRpdGxlLGRlc2Mpe3JldHVybiBgPGgyIGNsYXNzPSJzZWN0aW9uLXRpdGxlIj4ke3RpdGxlfTwvaDI+PHAgY2xhc3M9InNlY3Rpb24tZGVzYyI+JHtkZXNjfTwvcD5gO30KZnVuY3Rpb24gdGlwKHRleHQseWVsbG93PWZhbHNlKXtyZXR1cm4gYDxkaXYgY2xhc3M9Im5vdGljZSAke3llbGxvdz8neWVsbG93JzonJ30iPjxzcGFuPuKTmDwvc3Bhbj48c3Bhbj4ke3RleHR9PC9zcGFuPjwvZGl2PmA7fQpmdW5jdGlvbiByZW5kZXIoKXsgJCgnc3RlcHMnKS5pbm5lckhUTUw9bmFtZXMubWFwKChuLGkpPT5gPGRpdiBjbGFzcz0ic3RlcCAke2k9PT1zdGVwPydjdXJyZW50JzppPHN0ZXA/J2RvbmUnOicnfSIgJHtpPT09c3RlcD8nYXJpYS1jdXJyZW50PSJzdGVwIic6Jyd9PjxpPiR7aTxzdGVwPyfinJMnOmkrMX08L2k+JHtufTwvZGl2PmApLmpvaW4oJycpOyQoJ2Vycm9yJykuY2xhc3NOYW1lPSdlcnJvcic7JCgncHJldicpLnN0eWxlLmRpc3BsYXk9c3RlcD8nJzonbm9uZSc7JCgnZHJhZnQnKS5zdHlsZS5kaXNwbGF5PXN0ZXA9PT02Pydub25lJzonJzskKCduZXh0JykudGV4dENvbnRlbnQ9c3RlcD09PTY/J+ehruiupOWPkeW4gyc6J+S4i+S4gOatpSc7JCgnZm9ybScpLmlubmVySFRNTD1wYW5lbHNbc3RlcF0oKTskKCdib2R5Jykuc2Nyb2xsVG9wPTA7c3VtbWFyeSgpO2lmKHN0ZXA9PT0yKXVwZGF0ZVNwbGl0KCk7aWYoc3RlcD09PTQpdXBkYXRlVGltZSgpO2RvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoJyNmb3JtIC5maWVsZCcpLmZvckVhY2goKGVsLGkpPT57Y29uc3QgbGFiZWw9ZWwucXVlcnlTZWxlY3RvcignOnNjb3BlID4gbGFiZWwnKSxjb250cm9sPWVsLnF1ZXJ5U2VsZWN0b3IoJ2lucHV0Om5vdChbdHlwZT1yYWRpb10pOm5vdChbdHlwZT1jaGVja2JveF0pLHNlbGVjdCx0ZXh0YXJlYScpO2lmKGxhYmVsJiZjb250cm9sKXtpZighY29udHJvbC5pZCljb250cm9sLmlkPSdmJytpO2xhYmVsLmh0bWxGb3I9Y29udHJvbC5pZDtjb250cm9sLnNldEF0dHJpYnV0ZSgnYXJpYS1sYWJlbCcsbGFiZWwudGV4dENvbnRlbnQpO319KTt9CmNvbnN0IHBhbmVscz1bCigpPT5wYW5lbEhlYWRpbmcoJ+Whq+WGmeWfuuehgOS/oeaBrycsJ+S4uuWunumqjOWRveWQje+8jOW5tuaYjuehruacrOasoemcgOimgemqjOivgeeahOebruagh+OAgicpK2A8ZGl2IGNsYXNzPSJncmlkIj4ke2ZpZWxkKCflrp7pqozlkI3np7AnLGlucHV0KCduYW1lJywn5L6L5aaC77ya6auY5Lu35YC85Lit5oSP5ZCR55So5oi35Lya5ZGY6aG15a6e6aqMJywndGV4dCcsJ21heGxlbmd0aD0iNjAiJyksdHJ1ZSx0cnVlKX0ke2ZpZWxkKCflrp7pqoznm67nmoQnLGA8dGV4dGFyZWEgYXJpYS1sYWJlbD0i5a6e6aqM55uu55qEIiBpZD0icHVycG9zZSIgZGF0YS1rZXk9InB1cnBvc2UiIG1heGxlbmd0aD0iMzAwIiBwbGFjZWhvbGRlcj0i5L6L5aaC77ya6LCD5pW05Lya5ZGY5p2D55uK5paH5qGI77yM6aqM6K+B5piv5ZCm5o+Q5Y2H6aaW5qyh5LuY6LS56L2s5YyW546HIj4ke2VzYyhkLnB1cnBvc2UpfTwvdGV4dGFyZWE+YCx0cnVlLHRydWUpfSR7ZmllbGQoJ+i0n+i0o+S6uicsc2VsZWN0KCdvd25lcicsWyflvZPliY3nrqHnkIblkZgnLCfkuqflk4HotJ/otKPkuronLCfov5DokKXotJ/otKPkuronXSksdHJ1ZSl9JHtmaWVsZCgn5Lia5Yqh5L2N572uJyxzZWxlY3QoJ3Bvc2l0aW9uJyxbJ09C57uT5p2f5Lya5ZGY6aG1J10pLHRydWUsZmFsc2UsJ+acrOWOn+Wei+a8lOekuiBPQiDnu5PmnZ/lkI7nmoTkvJrlkZjpobXlrp7pqozjgIInKX0ke2ZpZWxkKCflrp7pqozlpIfms6gnLGA8dGV4dGFyZWEgYXJpYS1sYWJlbD0i5a6e6aqM5aSH5rOoIiBkYXRhLWtleT0ibm90ZSIgbWF4bGVuZ3RoPSI1MDAiIHBsYWNlaG9sZGVyPSLpgInloavvvIzooaXlhYXlrp7pqozog4zmma/miJbor7TmmI4iPiR7ZXNjKGQubm90ZSl9PC90ZXh0YXJlYT5gLGZhbHNlLHRydWUpfTwvZGl2PmArdGlwKCflrp7pqowgSUTjgIHliJvlu7rkurrlkozliJvlu7rml7bpl7TlsIblnKjkv53lrZjml7boh6rliqjnlJ/miJDjgIInKSwKKCk9PnBhbmVsSGVhZGluZygn6YCJ5oup55uu5qCH5Lq6576kJywn6YCJ5oup55So5oi35YiG5bGC5qCH562+77yM5bm26ZmQ5a6a5a6e6aqM6YCC55So6IyD5Zu044CCJykrYDxkaXYgY2xhc3M9ImdyaWQiPiR7ZmllbGQoJ+eUqOaIt+S7t+WAvCcsbXVsdGlTZWxlY3QoJ3ZhbHVlJyxbJ+mrmOS7t+WAvCcsJ+S4reS7t+WAvCcsJ+S9juS7t+WAvCddLCfnlKjmiLfku7flgLwnKSx0cnVlKX0ke2ZpZWxkKCfku5jotLnmhI/lkJEnLG11bHRpU2VsZWN0KCdpbnRlbnQnLFsn6auY5oSP5ZCRJywn5Lit5oSP5ZCRJywn5L2O5oSP5ZCRJ10sJ+S7mOi0ueaEj+WQkScpLHRydWUpfSR7ZmllbGQoJ+eUqOaIt+iMg+WbtCcsc2VsZWN0KCd1c2VycycsWyfpppbmrKHlkK/liqjmlrDnlKjmiLcnLCflrZjph4/nlKjmiLcnLCflhajpg6jnlKjmiLcnXSksdHJ1ZSl9JHtmaWVsZCgn5Lya5ZGY54q25oCBJyxzZWxlY3QoJ21lbWJlcicsWyfmnKrotK3kubDkvJrlkZgnLCfkvJrlkZjlt7Lov4fmnJ8nLCfkuI3pmZAnXSksdHJ1ZSl9JHtmaWVsZCgn5L2/55So5bmz5Y+wJyxzZWxlY3QoJ3BsYXRmb3JtJyxbJ0lPUycsJ+WuieWNkycsJ+m4v+iSmScsJ+WNjuS4uiddKSl9JHtmaWVsZCgn5p2l5rqQ5rig6YGTJyxzZWxlY3QoJ2NoYW5uZWwnLFsn5YWo6YOo5rig6YGTJywn6Ieq54S25paw5aKeJywn5bm/5ZGK5oqV5pS+Jywn5bqU55So5ZWG5bqXJ10pKX0ke2ZpZWxkKCfmjpLpmaTkurrnvqQnLGA8ZGl2IGNsYXNzPSJjaG9pY2VzIj4ke2NoZWNrKCdleGNsdWRlVGVzdCcsJ+a1i+ivlei0puWPtycpfSR7Y2hlY2soJ2V4Y2x1ZGVTdGFmZicsJ+WRmOW3pei0puWPtycpfTwvZGl2PmApfTwvZGl2PjxkaXYgc3R5bGU9Im1hcmdpbi10b3A6MjBweCI+JHt0aXAoJzxzdHJvbmc+5YWl57uE5p2h5Lu2PC9zdHJvbmc+77ya5bey5a6M5oiQIE9CIOmXruWNt+S4lOaooeWei+W3sui/lOWbnuWIhuWxgue7k+aenOOAguWQjOS4gOe7tOW6puWGhea7oei2s+S7u+aEj+S4gOmhue+8jOeUqOaIt+S7t+WAvOS4juS7mOi0ueaEj+WQkemcgOWQjOaXtua7oei2s++8m+mmluasoeivt+axguebruagh+mFjee9ruaXtumaj+acuuWFpee7hOOAgicpfTwvZGl2PjxkZXRhaWxzPjxzdW1tYXJ5Puafpeeci+WbuuWumuWFpee7hOinhOWImTwvc3VtbWFyeT48dWwgY2xhc3M9InJ1bGUtbGlzdCI+PGxpPuS/neWtmOWFpee7hOagh+etvuW/q+eFp++8jOWQjue7reagh+etvuWPmOWMluS4jeiHquWKqOaNoue7hOOAgjwvbGk+PGxpPuaooeWei+e7k+aenOe8uuWkseaIlui2heaXtu+8jOaJp+ihjOe6v+S4iuetlueVpe+8jOacrOasoeS4jeWFpee7hOOAgjwvbGk+PGxpPuWQjOS4gOS4muWKoeS9jee9rueahOWGsueqgeWunumqjOS6kuaWpe+8m+WMv+WQjei6q+S7veWcqOeZu+W9leWQjumcgOS4jui0puWPt+ihlOaOpeOAgjwvbGk+PC91bD48L2RldGFpbHM+YCwKKCk9PnBhbmVsSGVhZGluZygn6K6+572u5rWB6YeP5YiG57uEJywn5YWI56Gu5a6a5a6e6aqM6KaG55uW6IyD5Zu077yM5YaN5YiG6YWN5a+554Wn57uE5LiO5a6e6aqM57uE55qE5rWB6YeP44CCJykrYDxkaXYgY2xhc3M9ImNhcmQiPjxkaXYgY2xhc3M9ImNhcmQtaGVhZCI+5a6e6aqM6KaG55uW5q+U5L6LIDxzcGFuIHN0eWxlPSJmb250LXNpemU6MTJweDtjb2xvcjojOTA5Mzk5Ij7ljaDnrKblkIjmnaHku7bnmoTnlKjmiLc8L3NwYW4+PC9kaXY+PGRpdiBjbGFzcz0iY292ZXJhZ2UiPjxpbnB1dCBhcmlhLWxhYmVsPSLlrp7pqozopobnm5bmu5HlnZciIGlkPSJjb3ZlcmFnZVJhbmdlIiB0eXBlPSJyYW5nZSIgbWluPSIxIiBtYXg9IjEwMCIgdmFsdWU9IiR7ZC5jb3ZlcmFnZX0iPjxkaXYgY2xhc3M9InN1ZmZpeCI+JHtpbnB1dCgnY292ZXJhZ2UnLCflrp7pqozopobnm5bmr5TkvosnLCdudW1iZXInLCdtaW49IjEiIG1heD0iMTAwIiBzdGVwPSIxIicpfTxzcGFuPiU8L3NwYW4+PC9kaXY+PC9kaXY+PGRpdiBjbGFzcz0iaGVscCI+5pyq6KKr6KaG55uW55qE55So5oi357un57ut5L2/55So5bi46KeE57q/5LiK6YWN572u77yM5LiN6K6h5YWl5pys5a6e6aqM5a+554Wn57uE44CCPC9kaXY+PC9kaXY+PGRpdiBjbGFzcz0ic3BsaXQtaW5wdXRzIj48ZGl2IGNsYXNzPSJjYXJkIj48ZGl2IGNsYXNzPSJjYXJkLWhlYWQiPjxzcGFuPjxzcGFuIGNsYXNzPSJsZXR0ZXIiPkE8L3NwYW4+5a+554Wn57uEPC9zcGFuPjwvZGl2PiR7ZmllbGQoJ+WIhue7hOWQjeensCcsaW5wdXQoJ2FOYW1lJywn5a+554Wn57uE5ZCN56ewJywndGV4dCcsJ21heGxlbmd0aD0iMjAiJykpfTxkaXYgc3R5bGU9ImhlaWdodDoxMnB4Ij48L2Rpdj4ke2ZpZWxkKCfliIbmtYHmr5TkvosnLGA8ZGl2IGNsYXNzPSJzdWZmaXgiPiR7aW5wdXQoJ2EnLCdB57uE5YiG5rWB5q+U5L6LJywnbnVtYmVyJywnbWluPSIxIiBtYXg9Ijk5IiBzdGVwPSIxIicpfTxzcGFuPiU8L3NwYW4+PC9kaXY+YCl9PC9kaXY+PGRpdiBjbGFzcz0iY2FyZCI+PGRpdiBjbGFzcz0iY2FyZC1oZWFkIj48c3Bhbj48c3BhbiBjbGFzcz0ibGV0dGVyIGIiPkI8L3NwYW4+5a6e6aqM57uEPC9zcGFuPjwvZGl2PiR7ZmllbGQoJ+WIhue7hOWQjeensCcsaW5wdXQoJ2JOYW1lJywn5a6e6aqM57uE5ZCN56ewJywndGV4dCcsJ21heGxlbmd0aD0iMjAiJykpfTxkaXYgc3R5bGU9ImhlaWdodDoxMnB4Ij48L2Rpdj4ke2ZpZWxkKCfliIbmtYHmr5TkvosnLGA8ZGl2IGNsYXNzPSJzdWZmaXgiPiR7aW5wdXQoJ2InLCdC57uE5YiG5rWB5q+U5L6LJywnbnVtYmVyJywnbWluPSIxIiBtYXg9Ijk5IiBzdGVwPSIxIicpfTxzcGFuPiU8L3NwYW4+PC9kaXY+YCl9PC9kaXY+PC9kaXY+PGRpdiBjbGFzcz0iaGVscCI+5L+u5pS55LiA57uE5q+U5L6L77yM5Y+m5LiA57uE6Ieq5Yqo6KGl6b2Q77yb5Lik57uE5q+U5L6L5ZCI6K6hIDEwMCXjgII8L2Rpdj48ZGl2IGNsYXNzPSJiYXIiPjxkaXYgaWQ9ImJhckEiIHN0eWxlPSJiYWNrZ3JvdW5kOiM0MDllZmYiPjwvZGl2PjxkaXYgaWQ9ImJhckIiIHN0eWxlPSJiYWNrZ3JvdW5kOiM2M2M0YTUiPjwvZGl2PjxkaXYgaWQ9ImJhclJlc3QiIHN0eWxlPSJiYWNrZ3JvdW5kOiNkY2RmZTYiPjwvZGl2PjwvZGl2PjxkaXYgY2xhc3M9ImxlZ2VuZCIgaWQ9ImxlZ2VuZCI+PC9kaXY+PHAgY2xhc3M9ImhlbHAiIGlkPSJlc3RpbWF0ZSI+PC9wPiR7dGlwKCfmjInnqLPlrprnlKjmiLfmoIfor4bpmo/mnLrliIbmtYHvvIzlkIzkuIDnlKjmiLflp4vnu4jkv53mjIHljp/liIbnu4TjgILkurrmlbDkuLrmpoLnjofliIbphY3vvIzlrp7pmYXmr5Tkvovlj6/og73nlaXmnInms6LliqjjgIInKX1gLAooKT0+cGFuZWxIZWFkaW5nKCfnu5HlrprmiafooYzphY3nva4nLCfkuLrkuKTnu4TpgInmi6nphY3nva7niYjmnKzvvIzlj5HluIPlkI7plIHlrprvvIznoa7kv53lrp7pqozlj6/ov73muq/jgIInKStbJ0EnLCdCJ10ubWFwKGdyb3VwPT5gPGRpdiBjbGFzcz0iY2FyZCI+PGRpdiBjbGFzcz0iY2FyZC1oZWFkIj48c3Bhbj48c3BhbiBjbGFzcz0ibGV0dGVyICR7Z3JvdXA9PT0nQic/J2InOicnfSI+JHtncm91cH08L3NwYW4+JHtlc2MoZFtncm91cD09PSdBJz8nYU5hbWUnOidiTmFtZSddKX08L3NwYW4+PHNwYW4gc3R5bGU9ImZvbnQtc2l6ZToxMnB4O2NvbG9yOiM5MDkzOTkiPiR7Z3JvdXA9PT0nQSc/J+WvueeFp+e7hCDCtyDlvZPliY3nur/kuIrln7rnur8nOiflrp7pqoznu4Qgwrcg5paw562W55WlJ308L3NwYW4+PC9kaXY+JHtjb25maWdTZWxlY3QoJ2NvbmZpZycrZ3JvdXApfTxkaXYgY2xhc3M9ImNvbmZpZy1wcmV2aWV3IiBpZD0icHJldmlldyR7Z3JvdXB9Ij4ke2NvbmZpZ1ByZXZpZXcoJ2NvbmZpZycrZ3JvdXApfTwvZGl2PjwvZGl2PmApLmpvaW4oJycpK2A8ZGl2IGNsYXNzPSJncmlkIj4ke2ZpZWxkKCfphY3nva7lpLHotKXlhZzlupUnLGNvbmZpZ1NlbGVjdCgnZmFsbGJhY2snKSx0cnVlLHRydWUsJ+iOt+WPluaIluaJp+ihjOWunumqjOmFjee9ruWksei0peaXtu+8jOS9v+eUqOatpOmFjee9ruOAgicpfTwvZGl2PjxkaXYgc3R5bGU9Im1hcmdpbi10b3A6MThweCI+JHt0aXAoJ+mFjee9rumAiemhueS4uuekuuS+i+OAguatpOWunumqjOe7n+S4gOS9nOeUqOS6jiBPQiDnu5PmnZ/kvJrlkZjpobXvvJvmraPlvI/mjqXlhaXml7bpnIDmoKHpqozlrqLmiLfnq6/lhbzlrrnmgKflj4rlhrLnqoHlrp7pqozjgIInKX08L2Rpdj5gLAooKT0+cGFuZWxIZWFkaW5nKCforr7nva7nlJ/mlYjml7bpl7QnLCfljLrliIblkK/liqjjgIHlgZzmraLlhaXnu4TkuI7mr4/kvY3nlKjmiLfnmoTnu5Pmnpzop4Llr5/nqpflj6PjgIInKStgPGRpdiBjbGFzcz0iZ3JpZCI+JHtmaWVsZCgn5ZCv5Yqo5pa55byPJyxyYWRpb3MoJ3N0YXJ0TW9kZScsWyfnq4vljbPlkK/liqgnLCflrprml7blkK/liqgnXSksdHJ1ZSx0cnVlKX08ZGl2IGNsYXNzPSJmaWVsZCBmdWxsIiBpZD0ic3RhcnRGaWVsZCI+PGxhYmVsIGNsYXNzPSJyZXF1aXJlZCI+5ZCv5Yqo5pe26Ze0PC9sYWJlbD4ke2lucHV0KCdzdGFydCcsJ+WQr+WKqOaXtumXtCcsJ2RhdGV0aW1lLWxvY2FsJyl9PC9kaXY+JHtmaWVsZCgn5YGc5q2i5YWl57uE5pe26Ze0JyxpbnB1dCgnZW5kJywn5YGc5q2i5YWl57uE5pe26Ze0JywnZGF0ZXRpbWUtbG9jYWwnKSx0cnVlKX0ke2ZpZWxkKCfmjIfmoIfop4Llr5/nqpflj6MnLHNlbGVjdCgnd2luZG93JyxbJzEnLCczJywnNycsJzE0JywnMzAnXSksdHJ1ZSxmYWxzZSwn5Y2V5L2N77ya5aSp77yM5LuO5q+P5L2N55So5oi355qE5YWl57uE5pe26Ze05byA5aeL6K6h566X44CCJyl9JHtmaWVsZCgn6YWN572u55Sf5pWI5pe25py6JywnPGlucHV0IGFyaWEtbGFiZWw9IumFjee9rueUn+aViOaXtuacuiIgcmVhZG9ubHkgdmFsdWU9IuWFpee7hOWQjummluasoei/m+WFpeebruagh+S8muWRmOmhtSI+JyxmYWxzZSx0cnVlKX0ke2ZpZWxkKCflgZzmraLlhaXnu4TlkI7nmoTmiafooYzop4TliJknLHNlbGVjdCgnYWZ0ZXInLFsn6Lef6ZqP6Iez6KeC5a+f56qX5Y+j57uT5p2fJywn5YGc5q2i5YWl57uE5pe257uf5LiA5YiH5ZueJ10pLHRydWUsdHJ1ZSl9JHtmaWVsZCgn5a6e6aqM57uT5p2f5ZCO5om/5o6l6YWN572uJyxjb25maWdTZWxlY3QoJ2VuZENvbmZpZycpLHRydWUsdHJ1ZSl9PC9kaXY+PGRpdiBzdHlsZT0ibWFyZ2luLXRvcDoxOHB4IiBpZD0idGltZU5vdGljZSI+PC9kaXY+PGRpdiBjbGFzcz0iaGVscCI+5Lul5LiK5pe26Ze05Z2H5oyJ5b2T5YmN6K6+5aSH5pys5Zyw5pe25Yy65pi+56S677yaJHtlc2MoSW50bC5EYXRlVGltZUZvcm1hdCgpLnJlc29sdmVkT3B0aW9ucygpLnRpbWVab25lKX3jgII8L2Rpdj5gLAooKT0+cGFuZWxIZWFkaW5nKCforr7nva7mjIfmoIfkuI7npZ7nrZbkuIrmiqUnLCfpgInmi6nmlYjmnpzmjIfmoIfvvIzns7vnu5/oh6rliqjmkLrluKblrp7pqozouqvku73lkoznlKjmiLfliIblsYLkv6Hmga/jgIInKStgPGRpdiBjbGFzcz0iZ3JpZCI+JHtmaWVsZCgn56We562W5a6e6aqMIEtFWScsc2Vuc29yS2V5U2VsZWN0KCksdHJ1ZSx0cnVlLCfku44gNiDkuKrlm7rlrprlj4LmlbDkuK3pgInmi6kgMSDkuKrvvIzml6DpnIDmiYvliqjovpPlhaXjgILlvZPliY3lj4LmlbDlkI3np7DkuLrnpLrkvovjgIInKX0ke2ZpZWxkKCfmoLjlv4PmjIfmoIcnLHNlbGVjdCgnbWV0cmljJyxbJ+S7mOi0uei9rOWMlueOhycsJ+S6uuWdh+aUr+S7mOmHkeminScsJ+i0reS5sOaMiemSrueCueWHu+eOhyddKSx0cnVlKX0ke2ZpZWxkKCfop4Llr5/nqpflj6MnLGA8aW5wdXQgYXJpYS1sYWJlbD0i5oyH5qCH6KeC5a+f56qX5Y+jIiByZWFkb25seSB2YWx1ZT0i5YWl57uE5ZCOICR7ZXNjKGQud2luZG93KX0g5aSpIj5gKX0ke2ZpZWxkKCfovoXliqnmjIfmoIcnLGA8ZGl2IGNsYXNzPSJjaG9pY2VzIj4ke2NoZWNrKCdjbGljaycsJ+i0reS5sOaMiemSrueCueWHu+eOhycpfSR7Y2hlY2soJ3JldmVudWUnLCfkurrlnYfmlK/ku5jph5Hpop0nKX08L2Rpdj5gLGZhbHNlLHRydWUpfSR7ZmllbGQoJ+S/neaKpOaMh+aghycsYDxkaXYgY2xhc3M9ImNob2ljZXMiPiR7Y2hlY2soJ3JldGVudGlvbicsJ+asoeaXpeeVmeWtmOeOhycpfSR7Y2hlY2soJ3JlZnVuZCcsJ+mAgOasvueOhycpfTwvZGl2PmAsZmFsc2UsdHJ1ZSl9JHtmaWVsZCgn6aG16Z2i5pa55qGI5qCH6K+GJyxpbnB1dCgnY3VzdG9tJywn6YCJ5aGr77yM5L6L5aaCIGJlbmVmaXRzX2NvcHlfdGVzdCcsJ3RleHQnLCdtYXhsZW5ndGg9IjgwIicpLGZhbHNlLHRydWUpfTwvZGl2PjxkaXYgY2xhc3M9ImNvbmZpZy1wcmV2aWV3IiBpZD0ibWV0cmljSGVscCI+JHttZXRyaWNIZWxwKCl9PC9kaXY+PGgzIGNsYXNzPSJzdWJoZWFkaW5nIj7lm7rlrprkuIrmiqXkuovku7Y8L2gzPjxkaXY+PHNwYW4gY2xhc3M9InBpbGwiPuKckyDlrp7pqozlhaXnu4Q8L3NwYW4+PHNwYW4gY2xhc3M9InBpbGwiPuKckyDphY3nva7mm53lhYk8L3NwYW4+PHNwYW4gY2xhc3M9InBpbGwiPuKckyDotK3kubDngrnlh7s8L3NwYW4+PHNwYW4gY2xhc3M9InBpbGwiPuKckyDmlK/ku5jmiJDlip88L3NwYW4+PC9kaXY+PGRpdiBjbGFzcz0iaGVscCI+6YCJ5oup55WZ5a2Y5oiW6YCA5qy+5oyH5qCH5ZCO77yM6aKd5aSW5YWz6IGU5rS76LeD5oiW6YCA5qy+5LqL5Lu244CC5bu26L+f5pSv5LuY5oyJ5YWl57uE6K6w5b2V5b2S5Zug44CCPC9kaXY+PGRldGFpbHM+PHN1bW1hcnk+5p+l55yL57O757uf6Ieq5Yqo5pC65bim55qE5Y+C5pWw77yI5peg6ZyA5aGr5YaZ77yJPC9zdW1tYXJ5Pjx0YWJsZSBjbGFzcz0icGFyYW1zIj48dHI+PHRoPuWPguaVsDwvdGg+PHRoPuWQq+S5iTwvdGg+PC90cj4ke1tbJ2V4cGVyaW1lbnRfaWQgLyBleHBlcmltZW50X3ZlcnNpb24nLCflrp7pqowgSUQgLyDniYjmnKwnXSxbJ2dyb3VwX2lkJywn5YiG57uEIElEJ10sWydjb25maWdfaWQgLyBjb25maWdfdmVyc2lvbicsJ+WunumZheaJp+ihjOmFjee9riAvIOeJiOacrCddLFsndmFsdWVfdGllcl9hdF9hc3NpZ25tZW50Jywn5YWl57uE5pe255So5oi35Lu35YC8J10sWydpbnRlbnRfdGllcl9hdF9hc3NpZ25tZW50Jywn5YWl57uE5pe25LuY6LS55oSP5ZCRJ10sWydtb2RlbF92ZXJzaW9uJywn5YiG5bGC5qih5Z6L54mI5pysJ10sWydhc3NpZ25tZW50X3RpbWUnLCflhaXnu4Tml7bpl7QnXV0ubWFwKChbYSxiXSk9PmA8dHI+PHRkPjxjb2RlPiR7YX08L2NvZGU+PC90ZD48dGQ+JHtifTwvdGQ+PC90cj5gKS5qb2luKCcnKX08L3RhYmxlPjwvZGV0YWlscz5gLAooKT0+cGFuZWxIZWFkaW5nKCfpooTop4jlubblj5HluIMnLCfnoa7orqTlkITpobnorr7nva7jgILlj5HluIPlkI7lsIbplIHlrprliIbnu4Top4TliJnkuI7phY3nva7niYjmnKzjgIInKSt0aXAoJ+acrOWcsOWOn+Wei+S7heagoemqjOihqOWNleW5tuaooeaLn+WIm+W7uu+8jOS4jei/nuaOpee6v+S4iumFjee9ruaIluelnuetluOAgicpK3Jldmlldygn5Z+656GA5L+h5oGvJywwLFtbJ+WunumqjOWQjeensCcsZC5uYW1lXSxbJ+WunumqjOebrueahCcsZC5wdXJwb3NlXSxbJ+i0n+i0o+S6uiAvIOS9jee9ricsZC5vd25lcisnIC8gJytkLnBvc2l0aW9uXSwuLi4oZC5ub3RlP1tbJ+Wkh+azqCcsZC5ub3RlXV06W10pXSkrcmV2aWV3KCfnm67moIfkurrnvqQnLDEsW1sn55So5oi35YiG5bGCJyxhdWRpZW5jZUxhYmVsKCldLFsn55So5oi35p2h5Lu2JyxkLnVzZXJzKycgwrcgJytkLm1lbWJlcl0sWyfkvb/nlKjlubPlj7AnLGQucGxhdGZvcm1dLFsn5p2l5rqQ5rig6YGTJyxkLmNoYW5uZWxdLFsn5o6S6Zmk5Lq6576kJyxbZC5leGNsdWRlVGVzdD8n5rWL6K+V6LSm5Y+3JzonJyxkLmV4Y2x1ZGVTdGFmZj8n5ZGY5bel6LSm5Y+3JzonJ10uZmlsdGVyKEJvb2xlYW4pLmpvaW4oJ+OAgScpfHwn5pegJ11dKStyZXZpZXcoJ+a1gemHj+S4jumFjee9ricsMixbWyflrp7pqozopobnm5YnLGQuY292ZXJhZ2UrJyUnXSxbJ0EgwrcgJytkLmFOYW1lLGQuYSsnJSDihpIgJytjb25maWdzW2QuY29uZmlnQV0udGl0bGVdLFsnQiDCtyAnK2QuYk5hbWUsZC5iKyclIOKGkiAnK2NvbmZpZ3NbZC5jb25maWdCXS50aXRsZV0sWyflpLHotKXlhZzlupUnLGNvbmZpZ3NbZC5mYWxsYmFja10udGl0bGVdXSkrYDxkaXYgc3R5bGU9InRleHQtYWxpZ246cmlnaHQ7bWFyZ2luLXRvcDotOHB4O21hcmdpbi1ib3R0b206OHB4Ij48YnV0dG9uIHR5cGU9ImJ1dHRvbiIgY2xhc3M9InRleHQtYnRuIiBkYXRhLWVkaXQ9IjMiPuS/ruaUueaJp+ihjOmFjee9rjwvYnV0dG9uPjwvZGl2PmArcmV2aWV3KCfnlJ/mlYjml7bpl7QnLDQsW1sn5ZCv5Yqo5pa55byPJyxkLnN0YXJ0TW9kZT09PSfnq4vljbPlkK/liqgnPyflj5HluIPlkI7nq4vljbPlkK/liqgnOmQuc3RhcnQucmVwbGFjZSgnVCcsJyAnKV0sWyflgZzmraLlhaXnu4QnLGQuZW5kLnJlcGxhY2UoJ1QnLCcgJyldLFsn6KeC5a+f56qX5Y+jJywn5YWl57uE5ZCOICcrZC53aW5kb3crJyDlpKknXSxbJ+WBnOatouWQjuinhOWImScsZC5hZnRlcl0sWyfnu5PmnZ/lkI7mib/mjqUnLGNvbmZpZ3NbZC5lbmRDb25maWddLnRpdGxlXV0pK3Jldmlldygn5oyH5qCH5LiO5LiK5oqlJyw1LFtbJ+elnuetliBLRVknLGQua2V5XSxbJ+aguOW/g+aMh+aghycsZC5tZXRyaWNdLFsn6L6F5Yqp5oyH5qCHJyxbZC5jbGljaz8n6LSt5Lmw5oyJ6ZKu54K55Ye7546HJzonJyxkLnJldmVudWU/J+S6uuWdh+aUr+S7mOmHkeminSc6JyddLmZpbHRlcihCb29sZWFuKS5qb2luKCfjgIEnKXx8J+aXoCddLFsn5L+d5oqk5oyH5qCHJyxbZC5yZXRlbnRpb24/J+asoeaXpeeVmeWtmOeOhyc6JycsZC5yZWZ1bmQ/J+mAgOasvueOhyc6JyddLmZpbHRlcihCb29sZWFuKS5qb2luKCfjgIEnKXx8J+aXoCddLC4uLihkLmN1c3RvbT9bWyfpobXpnaLmlrnmoYjmoIfor4YnLGQuY3VzdG9tXV06W10pXSkrYDxsYWJlbCBjbGFzcz0iY2hlY2stcm93Ij48aW5wdXQgdHlwZT0iY2hlY2tib3giIGRhdGEta2V5PSJjb25maXJtZWQiICR7ZC5jb25maXJtZWQ/J2NoZWNrZWQnOicnfT7miJHlt7Lnoa7orqTnm67moIfkurrnvqTjgIHliIbmtYHmr5TkvovjgIHphY3nva7niYjmnKzlj4rnlJ/mlYjml7bpl7TjgII8L2xhYmVsPmAKXTsKZnVuY3Rpb24gY29uZmlnUHJldmlldyhrZXkpe2NvbnN0IGM9Y29uZmlnc1tkW2tleV1dO3JldHVybiBgPGRpdj48Yj4ke2VzYyhjLmRlc2MpfTwvYj48L2Rpdj48ZGl2PumFjee9rueJiOacrCAke2MudmVyc2lvbn3jgIDCt+OAgCR7Yy5raW5kfeOAgMK344CA56S65L6L6YWN572uPC9kaXY+YDt9CmZ1bmN0aW9uIG1ldHJpY0hlbHAoKXtyZXR1cm4geyfku5jotLnovazljJbnjocnOifnu5/orqHlj6PlvoTvvJrop4Llr5/nqpflj6PlhoXku5jotLnnmoTlhaXnu4TnlKjmiLfmlbAgw7cg5YWo6YOo5YWl57uE55So5oi35pWw77yM5oyJ55So5oi35Y676YeN44CCJywn5Lq65Z2H5pSv5LuY6YeR6aKdJzon57uf6K6h5Y+j5b6E77ya6KeC5a+f56qX5Y+j5YaF5YWl57uE55So5oi355qE5pSv5LuY5oC76YeR6aKdIMO3IOWFqOmDqOWFpee7hOeUqOaIt+aVsOOAgicsJ+i0reS5sOaMiemSrueCueWHu+eOhyc6J+e7n+iuoeWPo+W+hO+8muinguWvn+eql+WPo+WGheeCueWHu+i0reS5sOaMiemSrueahOWFpee7hOeUqOaIt+aVsCDDtyDlhajpg6jlhaXnu4TnlKjmiLfmlbDvvIzmjInnlKjmiLfljrvph43jgIInfVtkLm1ldHJpY107fQpmdW5jdGlvbiByZXZpZXcodGl0bGUsbixyb3dzKXtyZXR1cm4gYDxzZWN0aW9uIGNsYXNzPSJyZXZpZXctYmxvY2siPjxkaXYgY2xhc3M9InJldmlldy1oZWFkIj4ke3RpdGxlfTxidXR0b24gdHlwZT0iYnV0dG9uIiBjbGFzcz0idGV4dC1idG4iIGRhdGEtZWRpdD0iJHtufSI+5L+u5pS5PC9idXR0b24+PC9kaXY+PGRsIGNsYXNzPSJyZXZpZXctYm9keSI+JHtyb3dzLm1hcCgoW2ssdl0pPT5gPGR0PiR7ZXNjKGspfTwvZHQ+PGRkPiR7ZXNjKHYpfTwvZGQ+YCkuam9pbignJyl9PC9kbD48L3NlY3Rpb24+YDt9CmZ1bmN0aW9uIHN1bW1hcnkoKXsgJCgnc3VtbWFyeScpLmlubmVySFRNTD0nPGgzPuW9k+WJjeWunumqjOamguiniDwvaDM+JytbWyflrp7pqozlkI3np7AnLGQubmFtZXx8J+W+heWhq+WGmSddLFsn55uu5qCH55So5oi3JyxhdWRpZW5jZUxhYmVsKCldLFsn5Lia5Yqh5L2N572uJyxkLnBvc2l0aW9uXSxbJ+a1gemHj+WIhumFjScsJ+imhuebliAnKyhkLmNvdmVyYWdlfHwn4oCUJykrJyXjgIDCt+OAgEEgJysoZC5hfHwn4oCUJykrJyUgLyBCICcrKGQuYnx8J+KAlCcpKyclJ10sWyfmiafooYzphY3nva4nLCdB77yaJytjb25maWdzW2QuY29uZmlnQV0udGl0bGUrJzxicj5C77yaJytjb25maWdzW2QuY29uZmlnQl0udGl0bGVdLFsn5qC45b+D5oyH5qCHJyxkLm1ldHJpYysnIMK3ICcrZC53aW5kb3crJyDlpKknXV0ubWFwKChbayx2XSk9PmA8ZGl2IGNsYXNzPSJzdW1tYXJ5LXJvdyI+PHNtYWxsPiR7a308L3NtYWxsPjxkaXY+JHtrPT09J+aJp+ihjOmFjee9ric/djplc2Modil9PC9kaXY+PC9kaXY+YCkuam9pbignJykrJzxkaXYgY2xhc3M9InNpZGUtcnVsZSI+5bey5YWl57uE55So5oi35L+d5oyB5Y6f5YiG57uE44CCPGJyPuWPkeW4g+aXtumUgeWumumFjee9rueJiOacrOOAgjxicj7lhaXnu4TkuI7lrp7pmYXmm53lhYnliIbliKvorrDlvZXjgII8L2Rpdj4nO30KZnVuY3Rpb24gdXBkYXRlU3BsaXQoKXtjb25zdCBjb3ZlcmFnZT1OdW1iZXIoZC5jb3ZlcmFnZSl8fDAsYT1jb3ZlcmFnZSooTnVtYmVyKGQuYSl8fDApLzEwMCxiPWNvdmVyYWdlKihOdW1iZXIoZC5iKXx8MCkvMTAwOyQoJ2JhckEnKS5zdHlsZS53aWR0aD1hKyclJzskKCdiYXJCJykuc3R5bGUud2lkdGg9YisnJSc7JCgnYmFyUmVzdCcpLnN0eWxlLndpZHRoPSgxMDAtY292ZXJhZ2UpKyclJzskKCdsZWdlbmQnKS5pbm5lckhUTUw9YDxzcGFuIHN0eWxlPSItLWM6IzQwOWVmZiI+QSDnu4QgJHsrYS50b0ZpeGVkKDIpfSU8L3NwYW4+PHNwYW4gc3R5bGU9Ii0tYzojNjNjNGE1Ij5CIOe7hCAkeytiLnRvRml4ZWQoMil9JTwvc3Bhbj48c3BhbiBzdHlsZT0iLS1jOiNkY2RmZTYiPuacquWFpee7hCAkezEwMC1jb3ZlcmFnZX0lPC9zcGFuPmA7JCgnZXN0aW1hdGUnKS50ZXh0Q29udGVudD1g5LulIDEwLDAwMCDlkI3nrKblkIjmnaHku7bnmoTnlKjmiLfkuLrkvovvvJpBIOe7hOe6piAke01hdGgucm91bmQoYSoxMDApLnRvTG9jYWxlU3RyaW5nKCl9IOS6uu+8jEIg57uE57qmICR7TWF0aC5yb3VuZChiKjEwMCkudG9Mb2NhbGVTdHJpbmcoKX0g5Lq677yM5pyq5YWl57uE57qmICR7TWF0aC5yb3VuZCgoMTAwLWNvdmVyYWdlKSoxMDApLnRvTG9jYWxlU3RyaW5nKCl9IOS6uu+8iOS7heS4uuavlOS+i+ekuuaEj++8ieOAgmA7fQpmdW5jdGlvbiB1cGRhdGVUaW1lKCl7ICQoJ3N0YXJ0RmllbGQnKS5zdHlsZS5kaXNwbGF5PWQuc3RhcnRNb2RlPT09J+WumuaXtuWQr+WKqCc/Jyc6J25vbmUnO2xldCBlbmQ9bmV3IERhdGUoZC5lbmQpLHJlc3VsdD1uZXcgRGF0ZShlbmQuZ2V0VGltZSgpK051bWJlcihkLndpbmRvdykqODY0MDAwMDApOyQoJ3RpbWVOb3RpY2UnKS5pbm5lckhUTUw9dGlwKChOdW1iZXIuaXNOYU4ocmVzdWx0LmdldFRpbWUoKSk/J+ivt+mAieaLqeWBnOatouWFpee7hOaXtumXtOOAgic6J+mihOiuoeacgOaZmuinguWvn+WujOaIkOaXtumXtO+8mjxzdHJvbmc+Jytlc2MobG9jYWxEYXRlKHJlc3VsdC5nZXRUaW1lKCkpLnJlcGxhY2UoJ1QnLCcgJykpKyc8L3N0cm9uZz7jgILlgZzmraLlhaXnu4TlkI7ku43pnIDnrYnlvoXmnIDlkI7kuIDmibnnlKjmiLflrozmiJDop4Llr5/jgIInKSsoZC5hZnRlcj09PSflgZzmraLlhaXnu4Tml7bnu5/kuIDliIflm54nPyc8YnI+57uf5LiA5YiH5Zue5Lya57yp55+t6YOo5YiG55So5oi355qE562W55Wl5L2T6aqM5pe26Ze077yM5YiG5p6Q57uT5p6c5pe26ZyA6ICD6JmR5q2k5b2x5ZON44CCJzonJykpO30KJCgnZm9ybScpLmFkZEV2ZW50TGlzdGVuZXIoJ3N1Ym1pdCcsZT0+ZS5wcmV2ZW50RGVmYXVsdCgpKTskKCdmb3JtJykuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLGU9Pntjb25zdCBlbD1lLnRhcmdldDtpZihlbC5kYXRhc2V0LnRpZXIpe2NvbnN0IGtleT1lbC5kYXRhc2V0LnRpZXI7ZFtrZXldPUFycmF5LmZyb20oJChrZXkpLnF1ZXJ5U2VsZWN0b3JBbGwoJ2lucHV0OmNoZWNrZWQnKSxpbnB1dD0+aW5wdXQudmFsdWUpOyQoa2V5KS5jbGFzc0xpc3QucmVtb3ZlKCdpbnZhbGlkJyk7JChrZXkrJy10YWdzJykuaW5uZXJIVE1MPXNlbGVjdGVkVGllclRhZ3Moa2V5KTtkaXJ0eT10cnVlO2QuY29uZmlybWVkPWZhbHNlO3N1bW1hcnkoKTtyZXR1cm47fWlmKGVsLmlkPT09J2NvdmVyYWdlUmFuZ2UnKXtkLmNvdmVyYWdlPU51bWJlcihlbC52YWx1ZSk7JCgnY292ZXJhZ2UnKS52YWx1ZT1kLmNvdmVyYWdlO2RpcnR5PXRydWU7dXBkYXRlU3BsaXQoKTtzdW1tYXJ5KCk7cmV0dXJuO31jb25zdCBrZXk9ZWwuZGF0YXNldC5rZXk7aWYoIWtleSlyZXR1cm47ZFtrZXldPWVsLnR5cGU9PT0nY2hlY2tib3gnP2VsLmNoZWNrZWQ6ZWwudmFsdWU7ZGlydHk9dHJ1ZTtlbC5jbGFzc0xpc3QucmVtb3ZlKCdpbnZhbGlkJyk7aWYoa2V5IT09J2NvbmZpcm1lZCcpZC5jb25maXJtZWQ9ZmFsc2U7aWYoWydhJywnYiddLmluY2x1ZGVzKGtleSkmJmVsLnZhbHVlIT09JycmJk51bWJlcihlbC52YWx1ZSk+PTEmJk51bWJlcihlbC52YWx1ZSk8PTk5KXtjb25zdCBvdGhlcj1rZXk9PT0nYSc/J2InOidhJztkW290aGVyXT0xMDAtTnVtYmVyKGVsLnZhbHVlKTskKG90aGVyKS52YWx1ZT1kW290aGVyXTt9aWYoc3RlcD09PTIpe2lmKGtleT09PSdjb3ZlcmFnZScpJCgnY292ZXJhZ2VSYW5nZScpLnZhbHVlPWQuY292ZXJhZ2U7dXBkYXRlU3BsaXQoKTt9aWYoWydjb25maWdBJywnY29uZmlnQiddLmluY2x1ZGVzKGtleSkpJCgncHJldmlldycra2V5LnNsaWNlKC0xKSkuaW5uZXJIVE1MPWNvbmZpZ1ByZXZpZXcoa2V5KTtpZihzdGVwPT09NCl1cGRhdGVUaW1lKCk7aWYoa2V5PT09J21ldHJpYycpJCgnbWV0cmljSGVscCcpLmlubmVySFRNTD1tZXRyaWNIZWxwKCk7c3VtbWFyeSgpO30pOwokKCdmb3JtJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLGU9Pntjb25zdCBiPWUudGFyZ2V0LmNsb3Nlc3QoJ1tkYXRhLWVkaXRdJyk7aWYoYil7c3RlcD1OdW1iZXIoYi5kYXRhc2V0LmVkaXQpO3JlbmRlcigpO319KTsKZnVuY3Rpb24gdmFsaWRhdGUobil7bGV0IGVycj0nJyxpZD0nJztjb25zdCBmYWlsPShtZXNzYWdlLGtleSk9PntlcnI9bWVzc2FnZTtpZD1rZXk7fTtpZihuPT09MCl7aWYoIWQubmFtZS50cmltKCkpZmFpbCgn6K+35aGr5YaZ5a6e6aqM5ZCN56ew44CCJywnbmFtZScpO2Vsc2UgaWYoIWQucHVycG9zZS50cmltKCkpZmFpbCgn6K+35aGr5YaZ5a6e6aqM55uu55qE77yM6K+05piO5pys5qyh5oOz6aqM6K+B55qE5Y+Y5YyW44CCJywncHVycG9zZScpO31pZihuPT09MSYmIXRpZXJWYWx1ZXMoZC52YWx1ZSkubGVuZ3RoKWZhaWwoJ+ivt+iHs+WwkemAieaLqeS4gOmhueeUqOaIt+S7t+WAvOOAgicsJ3ZhbHVlJyk7ZWxzZSBpZihuPT09MSYmIXRpZXJWYWx1ZXMoZC5pbnRlbnQpLmxlbmd0aClmYWlsKCfor7foh7PlsJHpgInmi6nkuIDpobnku5jotLnmhI/lkJHjgIInLCdpbnRlbnQnKTtpZihuPT09Mil7aWYoIU51bWJlci5pc0ludGVnZXIoTnVtYmVyKGQuY292ZXJhZ2UpKXx8TnVtYmVyKGQuY292ZXJhZ2UpPDF8fE51bWJlcihkLmNvdmVyYWdlKT4xMDApZmFpbCgn5a6e6aqM6KaG55uW5q+U5L6L6ZyA5Li6IDHigJMxMDAg55qE5pW05pWw44CCJywnY292ZXJhZ2UnKTtlbHNlIGlmKCFOdW1iZXIuaXNJbnRlZ2VyKE51bWJlcihkLmEpKXx8IU51bWJlci5pc0ludGVnZXIoTnVtYmVyKGQuYikpfHxOdW1iZXIoZC5hKTwxfHxOdW1iZXIoZC5iKTwxfHxOdW1iZXIoZC5hKStOdW1iZXIoZC5iKSE9PTEwMClmYWlsKCfkuKTnu4Tmr5TkvovpnIDkuLogMeKAkzk5IOeahOaVtOaVsO+8jOS4lOWQiOiuoeS4uiAxMDAl44CCJywnYScpO2Vsc2UgaWYoIWQuYU5hbWUudHJpbSgpfHwhZC5iTmFtZS50cmltKCkpZmFpbCgn6K+35aGr5YaZ5Lik5Liq5YiG57uE55qE5ZCN56ew44CCJywhZC5hTmFtZS50cmltKCk/J2FOYW1lJzonYk5hbWUnKTtlbHNlIGlmKGQuYU5hbWUudHJpbSgpPT09ZC5iTmFtZS50cmltKCkpZmFpbCgn5Lik5Liq5YiG57uE5ZCN56ew5LiN6IO955u45ZCM44CCJywnYk5hbWUnKTt9aWYobj09PTMmJmQuY29uZmlnQT09PWQuY29uZmlnQilmYWlsKCflrp7pqoznu4TkuI7lr7nnhafnu4Tkvb/nlKjkuoblkIzkuIDphY3nva7vvIzor7fpgInmi6nkuI3lkIznmoTphY3nva7niYjmnKzjgIInLCdjb25maWdCJyk7aWYobj09PTQpe2NvbnN0IHN0YXJ0PWQuc3RhcnRNb2RlPT09J+eri+WNs+WQr+WKqCc/RGF0ZS5ub3coKTpuZXcgRGF0ZShkLnN0YXJ0KS5nZXRUaW1lKCksZW5kPW5ldyBEYXRlKGQuZW5kKS5nZXRUaW1lKCk7aWYoIU51bWJlci5pc0Zpbml0ZShzdGFydCl8fChkLnN0YXJ0TW9kZT09PSflrprml7blkK/liqgnJiZzdGFydDw9RGF0ZS5ub3coKSkpZmFpbCgn5a6a5pe25ZCv5Yqo5pe26Ze05b+F6aG75pma5LqO5b2T5YmN5pe26Ze044CCJywnc3RhcnQnKTtlbHNlIGlmKCFOdW1iZXIuaXNGaW5pdGUoZW5kKXx8ZW5kPD1zdGFydClmYWlsKCflgZzmraLlhaXnu4Tml7bpl7Tlv4XpobvmmZrkuo7lrp7pqozlkK/liqjml7bpl7TjgIInLCdlbmQnKTt9aWYobj09PTUmJiFzZW5zb3JLZXlzLmluY2x1ZGVzKGQua2V5KSlmYWlsKCfor7fpgInmi6nkuIDkuKrlm7rlrprnmoTnpZ7nrZbkuIrmiqXlj4LmlbDjgIInLCdrZXknKTtpZihuPT09NiYmIWQuY29uZmlybWVkKWZhaWwoJ+ivt+WLvumAieehruiupOWQjuWGjeWPkeW4g+WunumqjOOAgicsJycpO2lmKGVycil7aWYoc3RlcCE9PW4pe3N0ZXA9bjtyZW5kZXIoKTt9JCgnZXJyb3InKS50ZXh0Q29udGVudD1lcnI7JCgnZXJyb3InKS5jbGFzc05hbWU9J2Vycm9yIHZpc2libGUnOyQoJ2JvZHknKS5zY3JvbGxUb3A9MDtpZihpZCYmJChpZCkpeyQoaWQpLmNsYXNzTGlzdC5hZGQoJ2ludmFsaWQnKTskKGlkKS5mb2N1cygpO31yZXR1cm4gZmFsc2U7fXJldHVybiB0cnVlO30KJCgnbmV4dCcpLm9uY2xpY2s9KCk9PntpZighdmFsaWRhdGUoc3RlcCkpcmV0dXJuO2lmKHN0ZXA8Nil7c3RlcCsrO3JlbmRlcigpO31lbHNle2ZvcihsZXQgbj0wO248PTY7bisrKWlmKCF2YWxpZGF0ZShuKSlyZXR1cm47c2F2ZShmYWxzZSk7fX07JCgncHJldicpLm9uY2xpY2s9KCk9PntpZihzdGVwPjApe3N0ZXAtLTtyZW5kZXIoKTt9fTsKZnVuY3Rpb24gb3BlbihkYXRhPW51bGwsaWQ9bnVsbCl7ZD1kYXRhP3N0cnVjdHVyZWRDbG9uZShkYXRhKTpkZWZhdWx0cygpO2QudmFsdWU9dGllclZhbHVlcyhkLnZhbHVlKTtkLmludGVudD10aWVyVmFsdWVzKGQuaW50ZW50KTtkLmNvbmZpcm1lZD1mYWxzZTtlZGl0aW5nPWlkO3N0ZXA9MDtkaXJ0eT1mYWxzZTtyZW5kZXIoKTskKCdkaWFsb2cnKS5zaG93TW9kYWwoKTskKCduYW1lJykuZm9jdXMoKTt9CiQoJ2FkZCcpLm9uY2xpY2s9KCk9Pm9wZW4oKTtmdW5jdGlvbiBjbG9zZSgpe2lmKGRpcnR5JiYhY29uZmlybSgn5YWz6Zet5ZCO5bCG5Lii5aSx5pyq5L+d5a2Y55qE5L+u5pS544CC56Gu5a6a5YWz6Zet5ZCX77yfJykpcmV0dXJuOyQoJ2RpYWxvZycpLmNsb3NlKCk7JCgnYWRkJykuZm9jdXMoKTt9ICQoJ2Nsb3NlJykub25jbGljaz1jbG9zZTskKCdjYW5jZWwnKS5vbmNsaWNrPWNsb3NlOyQoJ2RpYWxvZycpLmFkZEV2ZW50TGlzdGVuZXIoJ2NhbmNlbCcsZT0+e2UucHJldmVudERlZmF1bHQoKTtjbG9zZSgpO30pOwokKCdkcmFmdCcpLm9uY2xpY2s9KCk9PntpZighZC5uYW1lLnRyaW0oKSl7c3RlcD0wO3JlbmRlcigpOyQoJ2Vycm9yJykudGV4dENvbnRlbnQ9J+S/neWtmOiNieeov+WJje+8jOivt+WFiOWhq+WGmeWunumqjOWQjeensOOAgic7JCgnZXJyb3InKS5jbGFzc05hbWU9J2Vycm9yIHZpc2libGUnOyQoJ25hbWUnKS5mb2N1cygpO3JldHVybjt9c2F2ZSh0cnVlKTt9OwpmdW5jdGlvbiBzYXZlKGRyYWZ0KXtsZXQgZXhpc3Rpbmc9cmVjb3Jkcy5maW5kKHI9PnIuaWQ9PT1lZGl0aW5nKTtjb25zdCByPXtpZDplZGl0aW5nfHwxMDAxK3JlY29yZHMubGVuZ3RoLGRhdGE6c3RydWN0dXJlZENsb25lKGQpLHN0YXR1czpkcmFmdD8n6I2J56i/JzpkLnN0YXJ0TW9kZT09PSflrprml7blkK/liqgnPyflvoXlkK/liqgnOifov5vooYzkuK0nLHRpbWU6ZXhpc3Rpbmc/LnRpbWV8fG5ldyBEYXRlKCkudG9Mb2NhbGVTdHJpbmcoJ3poLUNOJyx7aG91cjEyOmZhbHNlfSl9O2lmKGV4aXN0aW5nKXJlY29yZHNbcmVjb3Jkcy5pbmRleE9mKGV4aXN0aW5nKV09cjtlbHNlIHJlY29yZHMudW5zaGlmdChyKTskKCdkaWFsb2cnKS5jbG9zZSgpO2RpcnR5PWZhbHNlO2RyYXdSb3dzKCk7dG9hc3QoZHJhZnQ/J+iNieeov+W3suS/neWtmO+8jOWPr+WcqOWIl+ihqOe7p+e7ree8lui+keOAgic6J+WunumqjOWIm+W7uuaIkOWKn++8jOW3sueUn+aIkOaooeaLn+iusOW9leOAgicpOyQoJ2FkZCcpLmZvY3VzKCk7fQpmdW5jdGlvbiBkcmF3Um93cygpeyQoJ2VtcHR5Jykuc3R5bGUuZGlzcGxheT1yZWNvcmRzLmxlbmd0aD8nbm9uZSc6Jyc7JCgndG90YWwnKS50ZXh0Q29udGVudD0n5YWxICcrcmVjb3Jkcy5sZW5ndGgrJyDmnaEnOyQoJ3Jvd3MnKS5pbm5lckhUTUw9cmVjb3Jkcy5tYXAocj0+YDx0cj48dGQ+JHtyLmlkfTwvdGQ+PHRkIGNsYXNzPSJ0aXRsZS1jZWxsIj4ke2VzYyhyLmRhdGEubmFtZSl9PGRpdiBjbGFzcz0iaGVscCI+JHtlc2MoYXVkaWVuY2VMYWJlbChyLmRhdGEpKX08L2Rpdj48L3RkPjx0ZD7orqLpmIXpobU8L3RkPjx0ZD4ke3IuZGF0YS5jb25maWdBfTwvdGQ+PHRkPiR7ci5kYXRhLmNvbmZpZ0J9PC90ZD48dGQ+PHNwYW4gY2xhc3M9InN0YXR1cyAke3Iuc3RhdHVzPT09J+iNieeovyc/J2RyYWZ0JzonJ30iPiR7ci5zdGF0dXN9PC9zcGFuPjwvdGQ+PHRkPiR7ZXNjKHIuZGF0YS5rZXkpfHwn4oCUJ308L3RkPjx0ZD4ke2VzYyhyLnRpbWUpfTwvdGQ+PHRkPuato+W8jzwvdGQ+PHRkPiR7ci5zdGF0dXM9PT0n6I2J56i/Jz9gPGJ1dHRvbiBjbGFzcz0idGV4dC1idG4iIGRhdGEtcmVzdW1lPSIke3IuaWR9Ij7nu6fnu608L2J1dHRvbj5gOic8c3BhbiBjbGFzcz0icmV2aWV3LW9ubHkiPuW3suWIm+W7ujwvc3Bhbj4nfTwvdGQ+PC90cj5gKS5qb2luKCcnKTt9CiQoJ3Jvd3MnKS5vbmNsaWNrPWU9Pntjb25zdCBiPWUudGFyZ2V0LmNsb3Nlc3QoJ1tkYXRhLXJlc3VtZV0nKTtpZihiKXtjb25zdCByPXJlY29yZHMuZmluZCh4PT54LmlkPT09TnVtYmVyKGIuZGF0YXNldC5yZXN1bWUpKTtvcGVuKHIuZGF0YSxyLmlkKTt9fTtmdW5jdGlvbiB0b2FzdChtc2cpeyQoJ3RvYXN0JykudGV4dENvbnRlbnQ9bXNnOyQoJ3RvYXN0JykuY2xhc3NMaXN0LmFkZCgnc2hvdycpO3NldFRpbWVvdXQoKCk9PiQoJ3RvYXN0JykuY2xhc3NMaXN0LnJlbW92ZSgnc2hvdycpLDM1MDApO30KPC9zY3JpcHQ+CjwvYm9keT48L2h0bWw+Cg==",
  sleepRecord: "PCFkb2N0eXBlIGh0bWw+CjxodG1sIGxhbmc9InpoLUNOIj4KPGhlYWQ+CiAgPG1ldGEgY2hhcnNldD0idXRmLTgiPgogIDxtZXRhIG5hbWU9InZpZXdwb3J0IiBjb250ZW50PSJ3aWR0aD1kZXZpY2Utd2lkdGgsIGluaXRpYWwtc2NhbGU9MSI+CiAgPHRpdGxlPueUqOaIt+edoeecoOebkea1i+iusOW9lSDCtyDnhornjKvnnaHnnKDnrqHnkIblkI7lj7A8L3RpdGxlPgogIDxzdHlsZT4KICAgIDpyb290ey0tYmx1ZTojNDA5ZWZmOy0taW5rOiMzMDMxMzM7LS1tdXRlZDojOTA5Mzk5Oy0tYm9yZGVyOiNlYmVlZjU7LS1iYWNrZ3JvdW5kOiNlZWYxZjc7LS1zaWRlYmFyOiMzMDQ0NTc7LS1zaWRlYmFyLXRleHQ6I2M1Y2RkNjstLXNpZGViYXItd2lkdGg6MjIwcHh9CiAgICAqe2JveC1zaXppbmc6Ym9yZGVyLWJveH1ib2R5e21hcmdpbjowO2NvbG9yOnZhcigtLWluayk7Zm9udDoxNHB4LzEuNSAtYXBwbGUtc3lzdGVtLEJsaW5rTWFjU3lzdGVtRm9udCwiU2Vnb2UgVUkiLCJQaW5nRmFuZyBTQyIsIk1pY3Jvc29mdCBZYUhlaSIsc2Fucy1zZXJpZjtiYWNrZ3JvdW5kOnZhcigtLWJhY2tncm91bmQpfQogICAgYnV0dG9uLGlucHV0LHNlbGVjdHtmb250OmluaGVyaXR9YnV0dG9ue2N1cnNvcjpwb2ludGVyfWJ1dHRvbjpkaXNhYmxlZHtjdXJzb3I6ZGVmYXVsdDtvcGFjaXR5Oi40NX1idXR0b24saW5wdXQsc2VsZWN0e291dGxpbmU6bm9uZX1idXR0b246Zm9jdXMtdmlzaWJsZSxpbnB1dDpmb2N1cy12aXNpYmxlLHNlbGVjdDpmb2N1cy12aXNpYmxle291dGxpbmU6MnB4IHNvbGlkICM0MDllZmY7b3V0bGluZS1vZmZzZXQ6M3B4fWJ1dHRvbnt0cmFuc2l0aW9uOmJhY2tncm91bmQgLjE1cyxjb2xvciAuMTVzLGJvcmRlci1jb2xvciAuMTVzfXN2Z3tkaXNwbGF5OmJsb2NrfS5pY29ue3dpZHRoOjIwcHg7aGVpZ2h0OjIwcHg7ZmlsbDpub25lO3N0cm9rZTpjdXJyZW50Q29sb3I7c3Ryb2tlLXdpZHRoOjEuNjtzdHJva2UtbGluZWNhcDpyb3VuZDtzdHJva2UtbGluZWpvaW46cm91bmQ7ZmxleC1zaHJpbms6MH0uaGlkZGVuLFtoaWRkZW5de2Rpc3BsYXk6bm9uZSFpbXBvcnRhbnR9CiAgICAudG9wYmFye3Bvc2l0aW9uOmZpeGVkO3otaW5kZXg6MjA7aW5zZXQ6MCAwIGF1dG87aGVpZ2h0OjY0cHg7YmFja2dyb3VuZDojZmZmO2JvcmRlci1ib3R0b206MXB4IHNvbGlkICNlZGYwZjQ7ZGlzcGxheTpmbGV4O2FsaWduLWl0ZW1zOmNlbnRlcjtwYWRkaW5nLXJpZ2h0OjI2cHg7Ym94LXNoYWRvdzowIDFweCA0cHggIzIyMzc0YjA1fQogICAgLmJyYW5ke3dpZHRoOnZhcigtLXNpZGViYXItd2lkdGgpO2ZsZXgtc2hyaW5rOjA7ZGlzcGxheTpmbGV4O2FsaWduLWl0ZW1zOmNlbnRlcjtnYXA6MTBweDtwYWRkaW5nLWxlZnQ6MjFweDtjb2xvcjojNTI2NGIxO2ZvbnQtc2l6ZToxNnB4O2ZvbnQtd2VpZ2h0OjYwMDt3aGl0ZS1zcGFjZTpub3dyYXB9LmJyYW5kLWxvZ297d2lkdGg6MzRweDtoZWlnaHQ6MzRweDtib3JkZXItcmFkaXVzOjlweDtmbGV4LXNocmluazowfS5pY29uLWJ1dHRvbntib3JkZXI6MDtiYWNrZ3JvdW5kOnRyYW5zcGFyZW50O2Rpc3BsYXk6aW5saW5lLWZsZXg7YWxpZ24taXRlbXM6Y2VudGVyO2p1c3RpZnktY29udGVudDpjZW50ZXI7d2lkdGg6MzZweDtoZWlnaHQ6MzZweDtib3JkZXItcmFkaXVzOjRweDtjb2xvcjojNjA2MjY2fS5pY29uLWJ1dHRvbjpob3ZlcntiYWNrZ3JvdW5kOiNmMmY2ZmM7Y29sb3I6dmFyKC0tYmx1ZSl9LnRvcC1ob21le2NvbG9yOnZhcigtLWJsdWUpO21hcmdpbi1sZWZ0OjIwcHh9LnRvcC1zcGFjZXJ7ZmxleDoxfS5wcm90b3R5cGUtbWFya3tmb250LXNpemU6MTJweDtjb2xvcjojN2I4NTk2O2JhY2tncm91bmQ6I2Y1ZjdmYTtwYWRkaW5nOjRweCAxMHB4O2JvcmRlcjoxcHggc29saWQgI2VkZjBmNDtib3JkZXItcmFkaXVzOjRweDttYXJnaW4tcmlnaHQ6MjRweH0uYXZhdGFye3dpZHRoOjM0cHg7aGVpZ2h0OjM0cHg7Ym9yZGVyLXJhZGl1czo5cHg7YmFja2dyb3VuZDojNjZkNmQxO2Rpc3BsYXk6Z3JpZDtwbGFjZS1pdGVtczpjZW50ZXI7Y29sb3I6IzIzNDQ1NX0uYXZhdGFyIC5pY29ue3dpZHRoOjIzcHg7aGVpZ2h0OjIzcHh9LmNoZXZyb257d2lkdGg6MTNweDtoZWlnaHQ6MTNweDttYXJnaW4tbGVmdDoxMXB4O2NvbG9yOiM5MDkzOTl9CiAgICAuc2lkZWJhcntwb3NpdGlvbjpmaXhlZDtpbnNldDo2NHB4IGF1dG8gMCAwO3dpZHRoOnZhcigtLXNpZGViYXItd2lkdGgpO2JhY2tncm91bmQ6dmFyKC0tc2lkZWJhcik7Y29sb3I6dmFyKC0tc2lkZWJhci10ZXh0KTtvdmVyZmxvdzphdXRvO3BhZGRpbmctdG9wOjlweDt0cmFuc2l0aW9uOndpZHRoIC4yc30ubmF2LWl0ZW17ZGlzcGxheTpmbGV4O2FsaWduLWl0ZW1zOmNlbnRlcjtnYXA6MTRweDttaW4taGVpZ2h0OjU4cHg7cGFkZGluZzowIDI0cHg7Zm9udC1zaXplOjE0cHg7Y29sb3I6aW5oZXJpdDtib3JkZXI6MDt3aWR0aDoxMDAlO3RleHQtYWxpZ246bGVmdDtiYWNrZ3JvdW5kOnRyYW5zcGFyZW50O3doaXRlLXNwYWNlOm5vd3JhcH0ubmF2LWl0ZW0gLmljb257d2lkdGg6MTlweDtoZWlnaHQ6MTlweH0ubmF2LWl0ZW0+LmNoZXZyb257bWFyZ2luLWxlZnQ6YXV0bzt3aWR0aDoxMnB4O2hlaWdodDoxMnB4O2NvbG9yOiM3ZDhiOTh9Lm5hdi1pdGVtLnVzZXItZ3JvdXB7Y3Vyc29yOnBvaW50ZXJ9Lm5hdi1pdGVtLnVzZXItZ3JvdXA6aG92ZXJ7YmFja2dyb3VuZDojMmIzZDRlfS5zdWJtZW51IC5uYXYtaXRlbXttaW4taGVpZ2h0OjQ5cHg7cGFkZGluZy1sZWZ0OjQycHg7Z2FwOjEycHh9LnN1Ym1lbnUgLm5hdi1pdGVtIC5pY29ue3dpZHRoOjE3cHg7aGVpZ2h0OjE3cHh9Lm5hdi1pdGVtLmFjdGl2ZXtiYWNrZ3JvdW5kOiMyNTNiNTA7Y29sb3I6IzY5YjVmZjtib3JkZXItbGVmdDozcHggc29saWQgIzQwOWVmZjtwYWRkaW5nLWxlZnQ6MzlweH0uc3VibWVudS5oaWRkZW57ZGlzcGxheTpub25lfS5zaWRlYmFyLWJvdHRvbXtwYWRkaW5nOjM1cHggMjRweDtmb250LXNpemU6MTFweDtjb2xvcjojODI5MmExO2xldHRlci1zcGFjaW5nOjFweH0KICAgIC5zaGVsbHttYXJnaW4tbGVmdDp2YXIoLS1zaWRlYmFyLXdpZHRoKTtwYWRkaW5nLXRvcDo2NHB4O3RyYW5zaXRpb246bWFyZ2luLWxlZnQgLjJzfS50YWJiYXJ7aGVpZ2h0OjQ1cHg7YmFja2dyb3VuZDojZmZmO2JvcmRlci1ib3R0b206MXB4IHNvbGlkICNkZmU0ZWM7ZGlzcGxheTpmbGV4O2FsaWduLWl0ZW1zOnN0cmV0Y2g7cGFkZGluZy1sZWZ0OjE2cHg7Z2FwOjVweH0udGFie2Rpc3BsYXk6ZmxleDthbGlnbi1pdGVtczpjZW50ZXI7Z2FwOjhweDtwYWRkaW5nOjAgMTVweDtjb2xvcjojOTA5Mzk5O2ZvbnQtc2l6ZToxM3B4fS50YWIgLmljb257d2lkdGg6MTVweDtoZWlnaHQ6MTVweH0udGFiLnNlbGVjdGVke2NvbG9yOnZhcigtLWJsdWUpO2JvcmRlci1ib3R0b206MnB4IHNvbGlkIHZhcigtLWJsdWUpO2JhY2tncm91bmQ6I2Y3ZmJmZn0udGFiLnNlbGVjdGVkOjpiZWZvcmV7Y29udGVudDoiIjt3aWR0aDo2cHg7aGVpZ2h0OjZweDtib3JkZXItcmFkaXVzOjUwJTtiYWNrZ3JvdW5kOnZhcigtLWJsdWUpfS50YWItY2xvc2V7Y29sb3I6I2I5YzZkNDttYXJnaW4tbGVmdDoxMnB4O2ZvbnQtc2l6ZToxN3B4fQogICAgLndvcmtzcGFjZXtoZWlnaHQ6Y2FsYygxMDB2aCAtIDEwOXB4KTtvdmVyZmxvdzphdXRvO3BhZGRpbmc6MjRweDttaW4td2lkdGg6MH0ucGFnZS1oZWFkaW5ne2Rpc3BsYXk6ZmxleDthbGlnbi1pdGVtczpmbGV4LXN0YXJ0O2p1c3RpZnktY29udGVudDpzcGFjZS1iZXR3ZWVuO21hcmdpbi1ib3R0b206MjBweDtnYXA6MTZweH0ucGFnZS1oZWFkaW5nIGgxe2ZvbnQtc2l6ZToyMXB4O2xpbmUtaGVpZ2h0OjMwcHg7Zm9udC13ZWlnaHQ6NjAwO21hcmdpbjowIDAgNXB4O2xldHRlci1zcGFjaW5nOi4ycHh9LnN1YnRpdGxle21hcmdpbjowO2NvbG9yOiM5MDkzOTk7Zm9udC1zaXplOjEzcHh9LnRpbWV6b25le2Rpc3BsYXk6ZmxleDthbGlnbi1pdGVtczpjZW50ZXI7Z2FwOjZweDtjb2xvcjojOTA5Mzk5O2ZvbnQtc2l6ZToxMnB4O21hcmdpbi10b3A6NnB4O3doaXRlLXNwYWNlOm5vd3JhcH0udGltZXpvbmUgLmljb257d2lkdGg6MTRweDtoZWlnaHQ6MTRweH0uY2FyZHtiYWNrZ3JvdW5kOiNmZmY7Ym9yZGVyOjFweCBzb2xpZCAjZThlY2YyO2JvcmRlci1yYWRpdXM6NHB4O2JveC1zaGFkb3c6MCAxcHggM3B4ICMyNDM4NGYwMn0ucXVlcnktY2FyZHtwYWRkaW5nOjIycHggMjJweCAxN3B4O21hcmdpbi1ib3R0b206MThweH0ucXVlcnktZm9ybXtkaXNwbGF5OmZsZXg7YWxpZ24taXRlbXM6Y2VudGVyO2dhcDoyNHB4O2ZsZXgtd3JhcDp3cmFwfS5maWVsZHtkaXNwbGF5OmZsZXg7YWxpZ24taXRlbXM6Y2VudGVyO2dhcDoxMnB4fS5maWVsZD5sYWJlbHtjb2xvcjojNjA2MjY2O2ZvbnQtc2l6ZToxM3B4O3doaXRlLXNwYWNlOm5vd3JhcH0uaW5wdXR7aGVpZ2h0OjM2cHg7Ym9yZGVyOjFweCBzb2xpZCAjZGNkZmU2O2JvcmRlci1yYWRpdXM6NHB4O2JhY2tncm91bmQ6I2ZmZjtjb2xvcjojMzAzMTMzO3BhZGRpbmc6MCAxMnB4O3RyYW5zaXRpb246Ym9yZGVyIC4xNXN9LmlucHV0OmhvdmVye2JvcmRlci1jb2xvcjojYjhjM2NmfS5pbnB1dDpmb2N1c3tib3JkZXItY29sb3I6dmFyKC0tYmx1ZSl9LmlucHV0OjpwbGFjZWhvbGRlcntjb2xvcjojYjNiOWMzfS51aWQtaW5wdXR7d2lkdGg6MTk2cHh9LmRhdGUtcmFuZ2V7ZGlzcGxheTpmbGV4O2FsaWduLWl0ZW1zOmNlbnRlcjtib3JkZXI6MXB4IHNvbGlkICNkY2RmZTY7Ym9yZGVyLXJhZGl1czo0cHg7aGVpZ2h0OjM2cHg7cGFkZGluZzowIDlweDtnYXA6OHB4O2JhY2tncm91bmQ6I2ZmZn0uZGF0ZS1yYW5nZTpmb2N1cy13aXRoaW57Ym9yZGVyLWNvbG9yOnZhcigtLWJsdWUpfS5kYXRlLXJhbmdlIGlucHV0e2JvcmRlcjowO291dGxpbmU6bm9uZSFpbXBvcnRhbnQ7cGFkZGluZzowIDFweDt3aWR0aDoxMjZweDtmb250LXNpemU6MTJweDtjb2xvcjojNjA2MjY2O2JhY2tncm91bmQ6dHJhbnNwYXJlbnQ7bWluLXdpZHRoOjB9LmRhdGUtcmFuZ2U+c3Bhbntjb2xvcjojYjliZWM2O2ZvbnQtc2l6ZToxMnB4fS5kYXRlLXJhbmdlPi5pY29ue3dpZHRoOjE1cHg7aGVpZ2h0OjE1cHg7Y29sb3I6I2E5YjFiZH0uZm9ybS1hY3Rpb25ze2Rpc3BsYXk6ZmxleDtnYXA6MTBweH0uYnV0dG9ue2Rpc3BsYXk6aW5saW5lLWZsZXg7YWxpZ24taXRlbXM6Y2VudGVyO2p1c3RpZnktY29udGVudDpjZW50ZXI7Z2FwOjZweDtoZWlnaHQ6MzZweDtwYWRkaW5nOjAgMTdweDtib3JkZXI6MXB4IHNvbGlkICNkY2RmZTY7YmFja2dyb3VuZDojZmZmO2NvbG9yOiM2MDYyNjY7Ym9yZGVyLXJhZGl1czo0cHg7Zm9udC1zaXplOjEzcHg7d2hpdGUtc3BhY2U6bm93cmFwfS5idXR0b24gLmljb257d2lkdGg6MTVweDtoZWlnaHQ6MTVweH0uYnV0dG9uOmhvdmVye2NvbG9yOnZhcigtLWJsdWUpO2JvcmRlci1jb2xvcjojYjNkOGZmO2JhY2tncm91bmQ6I2VjZjVmZn0uYnV0dG9uLnByaW1hcnl7YmFja2dyb3VuZDp2YXIoLS1ibHVlKTtib3JkZXItY29sb3I6dmFyKC0tYmx1ZSk7Y29sb3I6I2ZmZn0uYnV0dG9uLnByaW1hcnk6aG92ZXJ7YmFja2dyb3VuZDojNjZiMWZmO2JvcmRlci1jb2xvcjojNjZiMWZmfS5idXR0b24uaXMtbG9hZGluZyAuaWNvbnthbmltYXRpb246c3BpbiAxcyBsaW5lYXIgaW5maW5pdGV9QGtleWZyYW1lcyBzcGlue3Rve3RyYW5zZm9ybTpyb3RhdGUoMzYwZGVnKX19CiAgICAucXVlcnktbWV0YXtkaXNwbGF5OmZsZXg7YWxpZ24taXRlbXM6Y2VudGVyO2dhcDo4cHg7anVzdGlmeS1jb250ZW50OnNwYWNlLWJldHdlZW47bWFyZ2luLXRvcDoxNXB4O2ZsZXgtd3JhcDp3cmFwfS5kZW1vLWFjY291bnRze2Rpc3BsYXk6ZmxleDthbGlnbi1pdGVtczpjZW50ZXI7Z2FwOjhweDtmbGV4LXdyYXA6d3JhcH0uZGVtby1sYWJlbHtmb250LXNpemU6MTJweDtjb2xvcjojOTA5Mzk5O21hcmdpbi1yaWdodDoycHh9LmRlbW8tY2hpcHtib3JkZXI6MXB4IHNvbGlkICNlZGYwZjQ7YmFja2dyb3VuZDojZjhmYWZjO2NvbG9yOiM2Yzc4ODg7Ym9yZGVyLXJhZGl1czozcHg7Zm9udC1zaXplOjExcHg7cGFkZGluZzozcHggN3B4fS5kZW1vLWNoaXA6aG92ZXIsLmRlbW8tY2hpcC5zZWxlY3RlZHtiYWNrZ3JvdW5kOiNlY2Y1ZmY7Ym9yZGVyLWNvbG9yOiNjNmUyZmY7Y29sb3I6IzQwOWVmZn0uZGVtby1jaGlwIHN0cm9uZ3tmb250LXdlaWdodDo1MDA7bWFyZ2luLXJpZ2h0OjVweDtmb250LXZhcmlhbnQtbnVtZXJpYzp0YWJ1bGFyLW51bXN9LnF1ZXJ5LXRpcHtmb250LXNpemU6MTJweDtjb2xvcjojYTFhN2IwfS5lcnJvcntmb250LXNpemU6MTJweDtjb2xvcjojZTA1YTVhO21hcmdpbjoxMnB4IDAgMDtkaXNwbGF5OmZsZXg7Z2FwOjZweDthbGlnbi1pdGVtczpjZW50ZXJ9LmVycm9yIC5pY29ue3dpZHRoOjE0cHg7aGVpZ2h0OjE0cHh9CiAgICAuY2FyZC1oZWFkaW5ne3BhZGRpbmc6MThweCAyMHB4O2Rpc3BsYXk6ZmxleDthbGlnbi1pdGVtczpjZW50ZXI7anVzdGlmeS1jb250ZW50OnNwYWNlLWJldHdlZW47Z2FwOjE0cHg7Ym9yZGVyLWJvdHRvbToxcHggc29saWQgI2YwZjJmNjtmbGV4LXdyYXA6d3JhcH0uY2FyZC1oZWFkaW5nIGgye21hcmdpbjowO2ZvbnQtc2l6ZToxNXB4O2ZvbnQtd2VpZ2h0OjYwMDtkaXNwbGF5OmZsZXg7YWxpZ24taXRlbXM6Y2VudGVyO2dhcDo4cHh9LmNhcmQtaGVhZGluZyBoMiAuaWNvbnt3aWR0aDoxN3B4O2hlaWdodDoxN3B4O2NvbG9yOiM3NDg1OWJ9LmNhcmQtY2FwdGlvbntmb250LXNpemU6MTJweDtjb2xvcjojYTFhN2IwO21hcmdpbi1sZWZ0OjEzcHg7Zm9udC13ZWlnaHQ6NDAwfS5yZXN1bHQtY29udGV4dHtkaXNwbGF5OmZsZXg7YWxpZ24taXRlbXM6Y2VudGVyO2dhcDo5cHg7Y29sb3I6IzkwOTM5OTtmb250LXNpemU6MTJweH0uY29udGV4dC1kaXZpZGVye2NvbG9yOiNkY2RmZTZ9LnJlc3VsdC1jb250ZXh0IGJ7Zm9udC13ZWlnaHQ6NTAwO2NvbG9yOiM2MDYyNjY7Zm9udC12YXJpYW50LW51bWVyaWM6dGFidWxhci1udW1zfS50YWJsZS1zY3JvbGx7b3ZlcmZsb3c6YXV0bzttYXgtaGVpZ2h0OmNhbGMoMTAwdmggLSA1MDBweCk7bWluLWhlaWdodDoyNjBweH0uZGF0YS10YWJsZXt3aWR0aDoxMDAlO2JvcmRlci1jb2xsYXBzZTpzZXBhcmF0ZTtib3JkZXItc3BhY2luZzowO3RhYmxlLWxheW91dDpmaXhlZDtmb250LXNpemU6MTJweDttaW4td2lkdGg6MTEzMnB4fS5kYXRhLXRhYmxlIHRoe3Bvc2l0aW9uOnN0aWNreTt0b3A6MDt6LWluZGV4OjE7YmFja2dyb3VuZDojZjZmOGZiO2NvbG9yOiM2MDYyNjY7Zm9udC13ZWlnaHQ6NTAwO3RleHQtYWxpZ246bGVmdDtwYWRkaW5nOjEzcHggMTNweDtib3JkZXItYm90dG9tOjFweCBzb2xpZCAjZThlY2YyO2hlaWdodDo0NnB4O3doaXRlLXNwYWNlOm5vd3JhcH0uZGF0YS10YWJsZSB0ZHtwYWRkaW5nOjE0cHggMTNweDtib3JkZXItYm90dG9tOjFweCBzb2xpZCAjZWRmMGY1O2hlaWdodDo1NHB4O2NvbG9yOiM2MDYyNjY7dmVydGljYWwtYWxpZ246bWlkZGxlfS5kYXRhLXRhYmxlIHRib2R5IHRyOmhvdmVyIHRke2JhY2tncm91bmQ6I2Y1ZjlmZn0uZGF0YS10YWJsZSB0Ym9keSB0cjpsYXN0LWNoaWxkIHRke2JvcmRlci1ib3R0b206MH0ubnVtZXJpY3tmb250LXZhcmlhbnQtbnVtZXJpYzp0YWJ1bGFyLW51bXM7d2hpdGUtc3BhY2U6bm93cmFwO2ZvbnQtc2l6ZToxMnB4fS5tb25ve2ZvbnQtZmFtaWx5OnVpLW1vbm9zcGFjZSxTRk1vbm8tUmVndWxhcixDb25zb2xhcyxtb25vc3BhY2U7Zm9udC1zaXplOjExcHg7d2hpdGUtc3BhY2U6bm93cmFwO2NvbG9yOiM2MDZjN2N9Lm11dGVke2NvbG9yOiNhNmFkYjchaW1wb3J0YW50fS5iYWRnZXtkaXNwbGF5OmlubGluZS1mbGV4O2FsaWduLWl0ZW1zOmNlbnRlcjtqdXN0aWZ5LWNvbnRlbnQ6Y2VudGVyO21pbi13aWR0aDoyOXB4O2hlaWdodDoyMnB4O3BhZGRpbmc6MCA4cHg7Ym9yZGVyOjFweCBzb2xpZDtib3JkZXItcmFkaXVzOjNweDtmb250LXNpemU6MTJweDtsaW5lLWhlaWdodDoyMHB4fS5iYWRnZS5ub3tjb2xvcjojNzFhMzgxO2JhY2tncm91bmQ6I2YwZjhmMztib3JkZXItY29sb3I6I2RiZWVlMX0uYmFkZ2UueWVze2NvbG9yOiNkMjkxMzU7YmFja2dyb3VuZDojZmZmN2U5O2JvcmRlci1jb2xvcjojZjVlNGM3fS5saW5rLWJ1dHRvbntib3JkZXI6MDtiYWNrZ3JvdW5kOnRyYW5zcGFyZW50O2NvbG9yOnZhcigtLWJsdWUpO3BhZGRpbmc6MDtmb250LXNpemU6MTJweDt3aGl0ZS1zcGFjZTpub3dyYXB9LmxpbmstYnV0dG9uOmhvdmVye2NvbG9yOiMxNjgzZWY7dGV4dC1kZWNvcmF0aW9uOnVuZGVybGluZX0uY29weS1idXR0b257cGFkZGluZzowO2JvcmRlcjowO2JhY2tncm91bmQ6dHJhbnNwYXJlbnQ7ZGlzcGxheTpmbGV4O2FsaWduLWl0ZW1zOmNlbnRlcjtnYXA6NnB4O21heC13aWR0aDoxMDAlO3RleHQtYWxpZ246bGVmdDtjb2xvcjppbmhlcml0fS5jb3B5LWJ1dHRvbiAuaWNvbnt3aWR0aDoxMnB4O2hlaWdodDoxMnB4O29wYWNpdHk6MDtjb2xvcjojYThiMmMwfS5jb3B5LWJ1dHRvbjpob3ZlciAuaWNvbiwuY29weS1idXR0b246Zm9jdXMtdmlzaWJsZSAuaWNvbntvcGFjaXR5OjF9LmNvcHktYnV0dG9uOmhvdmVye2NvbG9yOnZhcigtLWJsdWUpfS5taXNzaW5nLWVuZHtjb2xvcjojYjFiOGMxfS5hdWRpby1zdW1tYXJ5e2ZvbnQtc2l6ZToxMnB4O2NvbG9yOiM3NTgzOTl9LmF1ZGlvLXN1bW1hcnkgLmljb257ZGlzcGxheTppbmxpbmUtYmxvY2s7dmVydGljYWwtYWxpZ246LTNweDt3aWR0aDoxNHB4O2hlaWdodDoxNHB4O21hcmdpbi1yaWdodDo0cHg7Y29sb3I6IzllYWJiY30uZW1wdHktcGFuZWx7aGVpZ2h0OjMzMHB4O2Rpc3BsYXk6ZmxleDtmbGV4LWRpcmVjdGlvbjpjb2x1bW47YWxpZ24taXRlbXM6Y2VudGVyO2p1c3RpZnktY29udGVudDpjZW50ZXI7cGFkZGluZzozNXB4IDIwcHg7dGV4dC1hbGlnbjpjZW50ZXI7Y29sb3I6I2E4YjFiZn0uZW1wdHktYXJ0e3dpZHRoOjczcHg7aGVpZ2h0OjY3cHg7Y29sb3I6I2FlYmZkNTttYXJnaW4tYm90dG9tOjE3cHh9LmVtcHR5LXRpdGxle2ZvbnQtc2l6ZToxNHB4O2NvbG9yOiM4OTk2YTg7bWFyZ2luOjAgMCA3cHh9LmVtcHR5LXN1YnRpdGxle2ZvbnQtc2l6ZToxMnB4O2NvbG9yOiNhN2FmYmE7bWFyZ2luOjB9LnBhZ2luYXRpb257Ym9yZGVyLXRvcDoxcHggc29saWQgI2ViZWVmNTttaW4taGVpZ2h0OjYzcHg7cGFkZGluZzoxM3B4IDE4cHg7ZGlzcGxheTpmbGV4O2FsaWduLWl0ZW1zOmNlbnRlcjtqdXN0aWZ5LWNvbnRlbnQ6c3BhY2UtYmV0d2VlbjtnYXA6MTZweDtmbGV4LXdyYXA6d3JhcDtmb250LXNpemU6MTJweDtjb2xvcjojOTA5Mzk5fS5wYWdpbmF0aW9uLWNvbnRyb2xze2Rpc3BsYXk6ZmxleDthbGlnbi1pdGVtczpjZW50ZXI7Z2FwOjdweH0ucGFnZS1idXR0b257aGVpZ2h0OjI5cHg7bWluLXdpZHRoOjI5cHg7Ym9yZGVyOjA7Ym9yZGVyLXJhZGl1czozcHg7YmFja2dyb3VuZDojZjVmN2ZhO2NvbG9yOiM2MDYyNjY7Zm9udC1zaXplOjEycHg7cGFkZGluZzowIDhweH0ucGFnZS1idXR0b246aG92ZXJ7Y29sb3I6dmFyKC0tYmx1ZSl9LnBhZ2UtYnV0dG9uLmN1cnJlbnR7YmFja2dyb3VuZDp2YXIoLS1ibHVlKTtjb2xvcjojZmZmfS5wYWdlLWJ1dHRvbiAuaWNvbnt3aWR0aDoxNHB4O2hlaWdodDoxNHB4fS5wYWdlLXNpemV7aGVpZ2h0OjMwcHg7Y29sb3I6IzYwNjI2Njtib3JkZXI6MXB4IHNvbGlkICNkY2RmZTY7YmFja2dyb3VuZDojZmZmO2JvcmRlci1yYWRpdXM6M3B4O3BhZGRpbmc6MCA5cHg7Zm9udC1zaXplOjEycHg7bWFyZ2luLXJpZ2h0OjlweH0uanVtcC1pbnB1dHt3aWR0aDozN3B4O2hlaWdodDoyOXB4O2JvcmRlcjoxcHggc29saWQgI2RjZGZlNjtib3JkZXItcmFkaXVzOjNweDt0ZXh0LWFsaWduOmNlbnRlcjtjb2xvcjojNjA2MjY2O21hcmdpbjowIDJweDtmb250LXNpemU6MTJweH0uZm9vdGVyLW5vdGV7Zm9udC1zaXplOjExcHg7Y29sb3I6I2E1YWViYTtwYWRkaW5nOjE1cHggMXB4fQogICAgLmRldGFpbC1oZWFkaW5ne2FsaWduLWl0ZW1zOmNlbnRlcn0uZGV0YWlsLXRpdGxlLWxpbmV7ZGlzcGxheTpmbGV4O2FsaWduLWl0ZW1zOmNlbnRlcjtnYXA6MTVweH0uYmFjay1idXR0b257aGVpZ2h0OjMycHg7cGFkZGluZzowIDExcHg7Zm9udC1zaXplOjEycHh9LmRldGFpbC1oZWFkaW5nIGgxe21hcmdpbjowO2ZvbnQtc2l6ZToyMHB4fS5kZXRhaWwtc3VidGl0bGV7bWFyZ2luLXRvcDo2cHh9LmRldGFpbC1jYXJke21hcmdpbi1ib3R0b206MThweH0uZGV0YWlsLWdyaWR7ZGlzcGxheTpncmlkO2dyaWQtdGVtcGxhdGUtY29sdW1uczpyZXBlYXQoMyxtaW5tYXgoMCwxZnIpKTtwYWRkaW5nOjIycHggMjRweCAxMnB4O2dhcDoyNHB4IDMwcHg7bWFyZ2luOjB9LmRldGFpbC1ncmlkPmRpdnttaW4td2lkdGg6MH0uZGV0YWlsLWdyaWQgZHR7Zm9udC1zaXplOjEycHg7Y29sb3I6IzkwOTM5OTttYXJnaW4tYm90dG9tOjdweH0uZGV0YWlsLWdyaWQgZGR7bWFyZ2luOjA7bWluLWhlaWdodDoyMnB4O2ZvbnQtc2l6ZToxNHB4O2NvbG9yOiM0MDQ5NTc7ZGlzcGxheTpmbGV4O2FsaWduLWl0ZW1zOmNlbnRlcjtnYXA6OHB4O2ZsZXgtd3JhcDp3cmFwfS5kZXRhaWwtZ3JpZCBkZC5udW1lcmlje2ZvbnQtc2l6ZToxNHB4fS5kZXRhaWwtZ3JpZCAuZXhwbGFpbntmb250LXNpemU6MTFweDtjb2xvcjojYjBhMThifS5pbnRlcnJ1cHRpb24tbm90ZXttYXJnaW46OHB4IDI0cHggMjJweDtwYWRkaW5nOjExcHggMTNweDtkaXNwbGF5OmZsZXg7YWxpZ24taXRlbXM6ZmxleC1zdGFydDtnYXA6OHB4O2JvcmRlci1yYWRpdXM6M3B4O2ZvbnQtc2l6ZToxMnB4O2xpbmUtaGVpZ2h0OjEuODtjb2xvcjojODY5MzlmO2JhY2tncm91bmQ6I2Y3ZjlmY30uaW50ZXJydXB0aW9uLW5vdGUgLmljb257d2lkdGg6MTVweDtoZWlnaHQ6MTVweDttYXJnaW4tdG9wOjNweH0uaW50ZXJydXB0aW9uLW5vdGUuYWxlcnR7Y29sb3I6I2IxODAzNDtiYWNrZ3JvdW5kOiNmZmY4ZWQ7Ym9yZGVyOjFweCBzb2xpZCAjZjdlOWQwfS5pbnRlcnJ1cHRpb24tbm90ZSBzdHJvbmd7Zm9udC13ZWlnaHQ6NTAwO2Rpc3BsYXk6YmxvY2s7Y29sb3I6I2E5NzUyYn0uYXVkaW8tdGFibGV7bWluLXdpZHRoOjkyMHB4fS5hdWRpby10YWJsZSB0ZHtoZWlnaHQ6NThweH0uYXVkaW8tdGFibGUgLmF1ZGlvLW5hbWV7Zm9udC1zaXplOjEzcHg7Y29sb3I6IzQwNGQ2MTt3aGl0ZS1zcGFjZTpub3dyYXA7b3ZlcmZsb3c6aGlkZGVuO3RleHQtb3ZlcmZsb3c6ZWxsaXBzaXN9LmF1ZGlvLXRhYmxlIC5hdWRpby1uYW1lIC5pY29ue2Rpc3BsYXk6aW5saW5lLWJsb2NrO3dpZHRoOjE1cHg7aGVpZ2h0OjE1cHg7dmVydGljYWwtYWxpZ246LTNweDtjb2xvcjojOGE5ZWJkO21hcmdpbi1yaWdodDo4cHh9LnBhcnRpYWwtdGltZXtmb250LXNpemU6MTFweDtjb2xvcjojYmE4YTNkO3doaXRlLXNwYWNlOm5vd3JhcH0uYXVkaW8tZm9vdG5vdGV7cGFkZGluZzoxM3B4IDIwcHg7Ym9yZGVyLXRvcDoxcHggc29saWQgI2ViZWVmNTtmb250LXNpemU6MTJweDtjb2xvcjojYTBhOGIzfS5hdWRpby1zY3JvbGx7b3ZlcmZsb3c6YXV0b30uZGV0YWlsLWVtcHR5e2hlaWdodDoyMzBweH0udG9hc3R7cG9zaXRpb246Zml4ZWQ7ei1pbmRleDoxMDA7bGVmdDo1MCU7dG9wOjIzcHg7dHJhbnNmb3JtOnRyYW5zbGF0ZVgoLTUwJSk7YmFja2dyb3VuZDojZjBmOWViO2JvcmRlcjoxcHggc29saWQgI2UxZjNkODtjb2xvcjojNjdhMzRhO2JvcmRlci1yYWRpdXM6NHB4O3BhZGRpbmc6MTBweCAyMnB4O2JveC1zaGFkb3c6MCA0cHggMjBweCAjMjMzNDRmMGQ7Zm9udC1zaXplOjEzcHh9CiAgICBib2R5LmNvbGxhcHNlZHstLXNpZGViYXItd2lkdGg6NjRweH0uY29sbGFwc2VkIC5icmFuZHt3aWR0aDo2NHB4O3BhZGRpbmctbGVmdDoxNXB4fS5jb2xsYXBzZWQgLmJyYW5kLW5hbWUsLmNvbGxhcHNlZCAubmF2LWxhYmVsLC5jb2xsYXBzZWQgLnNpZGViYXItYm90dG9tLC5jb2xsYXBzZWQgLm5hdi1pdGVtPi5jaGV2cm9ue2Rpc3BsYXk6bm9uZX0uY29sbGFwc2VkIC5uYXYtaXRlbXtwYWRkaW5nLWxlZnQ6MjJweDtnYXA6MH0uY29sbGFwc2VkIC5zdWJtZW51IC5uYXYtaXRlbXtwYWRkaW5nLWxlZnQ6MjRweH0uY29sbGFwc2VkIC5zdWJtZW51IC5uYXYtaXRlbS5hY3RpdmV7cGFkZGluZy1sZWZ0OjIxcHh9LmNvbGxhcHNlZCAudG9wYmFyIC5icmFuZHtvdmVyZmxvdzpoaWRkZW59CiAgICBAbWVkaWEobWluLXdpZHRoOjE2NTBweCl7LndvcmtzcGFjZXtwYWRkaW5nOjI4cHggMzBweH0ucXVlcnktY2FyZHtwYWRkaW5nOjI0cHh9LnF1ZXJ5LWZvcm17Z2FwOjMycHh9LnVpZC1pbnB1dHt3aWR0aDoyMzBweH0uZGF0ZS1yYW5nZSBpbnB1dHt3aWR0aDoxNDRweH0uZGF0YS10YWJsZXtmb250LXNpemU6MTNweH0ubnVtZXJpY3tmb250LXNpemU6MTNweH0ubW9ub3tmb250LXNpemU6MTJweH0uZGF0YS10YWJsZSB0ZHtoZWlnaHQ6NTdweH0udGFibGUtc2Nyb2xse21heC1oZWlnaHQ6Y2FsYygxMDB2aCAtIDUxMHB4KX19CiAgICBAbWVkaWEobWF4LXdpZHRoOjExOTBweCl7LnF1ZXJ5LWZvcm17Z2FwOjE2cHh9LnF1ZXJ5LW1ldGF7Z2FwOjEycHh9LnF1ZXJ5LXRpcHt3aWR0aDoxMDAlO3BhZGRpbmctdG9wOjJweH0ud29ya3NwYWNle3BhZGRpbmc6MThweH0uYnJhbmR7Zm9udC1zaXplOjE0cHh9LmRldGFpbC1ncmlke2dhcDoyMnB4IDIwcHh9LmNhcmQtY2FwdGlvbntkaXNwbGF5Om5vbmV9LnRhYmxlLXNjcm9sbHttYXgtaGVpZ2h0OmNhbGMoMTAwdmggLSA1NDBweCl9fQogICAgQG1lZGlhKG1heC13aWR0aDo4MDBweCl7Ym9keXstLXNpZGViYXItd2lkdGg6NjRweH0uYnJhbmR7d2lkdGg6NjRweDtwYWRkaW5nLWxlZnQ6MTVweH0uYnJhbmQtbmFtZSwubmF2LWxhYmVsLC5zaWRlYmFyLWJvdHRvbSwubmF2LWl0ZW0+LmNoZXZyb257ZGlzcGxheTpub25lfS5uYXYtaXRlbXtwYWRkaW5nLWxlZnQ6MjJweDtnYXA6MH0uc3VibWVudSAubmF2LWl0ZW17cGFkZGluZy1sZWZ0OjI0cHh9LnN1Ym1lbnUgLm5hdi1pdGVtLmFjdGl2ZXtwYWRkaW5nLWxlZnQ6MjFweH0ucHJvdG90eXBlLW1hcmt7bWFyZ2luLXJpZ2h0OjEycHh9LnRvcC1ob21le21hcmdpbi1sZWZ0OjhweH0ud29ya3NwYWNle3BhZGRpbmc6MTRweH0uZGV0YWlsLWdyaWR7Z3JpZC10ZW1wbGF0ZS1jb2x1bW5zOnJlcGVhdCgyLG1pbm1heCgwLDFmcikpfS5xdWVyeS1mb3Jte2FsaWduLWl0ZW1zOmZsZXgtc3RhcnR9LmZpZWxke2dhcDo4cHh9LmZpZWxkPmxhYmVse21pbi13aWR0aDo1N3B4fS5kYXRlLXJhbmdlIGlucHV0e3dpZHRoOjExNXB4fS50aW1lem9uZXtkaXNwbGF5Om5vbmV9LnF1ZXJ5LWNhcmR7cGFkZGluZzoxN3B4fS5wYWdlLWhlYWRpbmcgaDF7Zm9udC1zaXplOjE5cHh9LnBhZ2luYXRpb257cGFkZGluZzoxMnB4fS5wYWdpbmF0aW9uLWNvbnRyb2xze2dhcDo0cHh9Lmp1bXAtbGFiZWwsLmp1bXAtaW5wdXR7ZGlzcGxheTpub25lfX0KICAgIEBtZWRpYShwcmVmZXJzLXJlZHVjZWQtbW90aW9uOnJlZHVjZSl7Knt0cmFuc2l0aW9uOm5vbmUhaW1wb3J0YW50O2FuaW1hdGlvbjpub25lIWltcG9ydGFudH19CiAgCgpoZWFkZXIudG9wYmFyLCBhc2lkZS5zaWRlYmFyLCAudGFiYmFyIHsgZGlzcGxheTogbm9uZSAhaW1wb3J0YW50OyB9Ci5zaGVsbCB7IG1hcmdpbi1sZWZ0OiAwICFpbXBvcnRhbnQ7IHBhZGRpbmctdG9wOiAwICFpbXBvcnRhbnQ7IG1pbi1oZWlnaHQ6IDEwMHZoICFpbXBvcnRhbnQ7IH0KbWFpbi53b3Jrc3BhY2UgeyBwYWRkaW5nOiAxNnB4IDIwcHggIWltcG9ydGFudDsgfQo8L3N0eWxlPgo8L2hlYWQ+Cjxib2R5PgogIDxzdmcgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiBhcmlhLWhpZGRlbj0idHJ1ZSIgc3R5bGU9InBvc2l0aW9uOmFic29sdXRlO3dpZHRoOjA7aGVpZ2h0OjA7b3ZlcmZsb3c6aGlkZGVuIj48ZGVmcz4KICAgIDxzeW1ib2wgaWQ9ImktbWVudSIgdmlld0JveD0iMCAwIDI0IDI0Ij48cGF0aCBkPSJNNCA1aDE2TTQgMTJoMTFNNCAxOWgxNm0wLTExLTQgNCA0IDQiLz48L3N5bWJvbD4KICAgIDxzeW1ib2wgaWQ9ImktaG9tZSIgdmlld0JveD0iMCAwIDI0IDI0Ij48cGF0aCBkPSJtMyAxMCA5LTcgOSA3TTUgOXYxMmgxNFY5TTkgMjF2LTdoNnY3Ii8+PC9zeW1ib2w+CiAgICA8c3ltYm9sIGlkPSJpLWNvbmZpZyIgdmlld0JveD0iMCAwIDI0IDI0Ij48cmVjdCB4PSIzIiB5PSIzIiB3aWR0aD0iMTgiIGhlaWdodD0iMTgiIHJ4PSIzIi8+PHBhdGggZD0iTTcgOGgxME03IDE2aDEwbS03LTExdjZtNCAydjYiLz48L3N5bWJvbD4KICAgIDxzeW1ib2wgaWQ9Imktb3JkZXIiIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZD0iTTE0IDIxSDVWNGgxMHY1TTggOGg0TTggMTJoM004IDE2aDIiLz48Y2lyY2xlIGN4PSIxNyIgY3k9IjE1IiByPSI1Ii8+PHBhdGggZD0iTTE3IDEydjNoMiIvPjwvc3ltYm9sPgogICAgPHN5bWJvbCBpZD0iaS1jaGFydCIgdmlld0JveD0iMCAwIDI0IDI0Ij48cGF0aCBkPSJNNCAyMVYxMm02IDlWOG02IDEzVjVtNSAwLTUtMi01IDUtNS0zLTMgM00yMSAxMXYxMCIvPjwvc3ltYm9sPgogICAgPHN5bWJvbCBpZD0iaS1zY3JlZW4iIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHJlY3QgeD0iMyIgeT0iNCIgd2lkdGg9IjE4IiBoZWlnaHQ9IjEzIiByeD0iMiIvPjxwYXRoIGQ9Ik04IDIxbDQtNCA0IDRNNiAxMmw0LTMgNCAzIDQtNSIvPjwvc3ltYm9sPgogICAgPHN5bWJvbCBpZD0iaS1nZWFyIiB2aWV3Qm94PSIwIDAgMjQgMjQiPjxwYXRoIGQ9Im05IDMgMS0xaDRsMSAzIDMgMSAzIDItMSAzIDEgMy0yIDMtMyAxLTEgM2gtNWwtMS0zLTMtMS0yLTMgMS0zLTEtMyAzLTJ6Ii8+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMSIgcj0iMyIvPjwvc3ltYm9sPgogICAgPHN5bWJvbCBpZD0iaS10YWciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZD0iTTUgOCAxMiAybDcgNnYxM0g1eiIvPjxjaXJjbGUgY3g9IjEyIiBjeT0iOCIgcj0iMS41Ii8+PC9zeW1ib2w+CiAgICA8c3ltYm9sIGlkPSJpLXVzZXIiIHZpZXdCb3g9IjAgMCAyNCAyNCI+PGNpcmNsZSBjeD0iMTIiIGN5PSI2IiByPSI0Ii8+PHBhdGggZD0iTTQgMjF2LTNhNSA1IDAgMCAxIDUtNWg2YTUgNSAwIDAgMSA1IDV2MyIvPjwvc3ltYm9sPgogICAgPHN5bWJvbCBpZD0iaS1maWxlIiB2aWV3Qm94PSIwIDAgMjQgMjQiPjxwYXRoIGQ9Ik01IDJoOWw1IDV2MTVINXpNMTQgMnY2aDVNOSAxM2w2IDVtMC01LTYgNSIvPjwvc3ltYm9sPgogICAgPHN5bWJvbCBpZD0iaS1tYWlsIiB2aWV3Qm94PSIwIDAgMjQgMjQiPjxyZWN0IHg9IjIiIHk9IjUiIHdpZHRoPSIyMCIgaGVpZ2h0PSIxNSIgcng9IjIiLz48cGF0aCBkPSJtMyA2IDkgOCA5LTgiLz48L3N5bWJvbD4KICAgIDxzeW1ib2wgaWQ9ImktbW9vbiIgdmlld0JveD0iMCAwIDI0IDI0Ij48cGF0aCBkPSJNMjAgMTVBOSA5IDAgMCAxIDkgM2E5IDkgMCAxIDAgMTEgMTJ6Ii8+PHBhdGggZD0iTTE3IDN2NG0tMi0yaDQiLz48L3N5bWJvbD4KICAgIDxzeW1ib2wgaWQ9ImktY2hldnJvbiIgdmlld0JveD0iMCAwIDI0IDI0Ij48cGF0aCBkPSJtNiA5IDYgNiA2LTYiLz48L3N5bWJvbD4KICAgIDxzeW1ib2wgaWQ9Imktc2VhcmNoIiB2aWV3Qm94PSIwIDAgMjQgMjQiPjxjaXJjbGUgY3g9IjEwLjUiIGN5PSIxMC41IiByPSI2LjUiLz48cGF0aCBkPSJtMTYgMTYgNSA1Ii8+PC9zeW1ib2w+CiAgICA8c3ltYm9sIGlkPSJpLWNsb2NrIiB2aWV3Qm94PSIwIDAgMjQgMjQiPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjkiLz48cGF0aCBkPSJNMTIgNnY2bDQgMiIvPjwvc3ltYm9sPgogICAgPHN5bWJvbCBpZD0iaS1jYWxlbmRhciIgdmlld0JveD0iMCAwIDI0IDI0Ij48cmVjdCB4PSIzIiB5PSI1IiB3aWR0aD0iMTgiIGhlaWdodD0iMTciIHJ4PSIyIi8+PHBhdGggZD0iTTcgMnY2bTEwLTZ2Nk0zIDExaDE4Ii8+PC9zeW1ib2w+CiAgICA8c3ltYm9sIGlkPSJpLWxlZnQiIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZD0ibTE0IDYtNiA2IDYgNiIvPjwvc3ltYm9sPgogICAgPHN5bWJvbCBpZD0iaS1yaWdodCIgdmlld0JveD0iMCAwIDI0IDI0Ij48cGF0aCBkPSJtMTAgNiA2IDYtNiA2Ii8+PC9zeW1ib2w+CiAgICA8c3ltYm9sIGlkPSJpLWJhY2siIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZD0ibTEwIDUtNyA3IDcgN00zIDEyaDE4Ii8+PC9zeW1ib2w+CiAgICA8c3ltYm9sIGlkPSJpLWNvcHkiIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHJlY3QgeD0iOCIgeT0iOCIgd2lkdGg9IjEzIiBoZWlnaHQ9IjEzIiByeD0iMiIvPjxwYXRoIGQ9Ik0xNiA4VjNIM3YxM2g1Ii8+PC9zeW1ib2w+CiAgICA8c3ltYm9sIGlkPSJpLWluZm8iIHZpZXdCb3g9IjAgMCAyNCAyNCI+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iOSIvPjxwYXRoIGQ9Ik0xMiAxMXY2bTAtMTB2LjEiLz48L3N5bWJvbD4KICAgIDxzeW1ib2wgaWQ9ImktbXVzaWMiIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZD0iTTkgMThWNWwxMS0ydjEzTTkgOGwxMS0yIi8+PGVsbGlwc2UgY3g9IjYiIGN5PSIxOCIgcng9IjMiIHJ5PSIzIi8+PGVsbGlwc2UgY3g9IjE3IiBjeT0iMTYiIHJ4PSIzIiByeT0iMyIvPjwvc3ltYm9sPgogICAgPHN5bWJvbCBpZD0iaS1saXN0IiB2aWV3Qm94PSIwIDAgMjQgMjQiPjxyZWN0IHg9IjQiIHk9IjMiIHdpZHRoPSIxNiIgaGVpZ2h0PSIxOSIgcng9IjIiLz48cGF0aCBkPSJNOCA4aDhNOCAxMmg4TTggMTZoNSIvPjwvc3ltYm9sPgogICAgPHN5bWJvbCBpZD0iaS1wYW5kYSIgdmlld0JveD0iMCAwIDI0IDI0Ij48Y2lyY2xlIGN4PSI2IiBjeT0iNSIgcj0iMyIgZmlsbD0iY3VycmVudENvbG9yIi8+PGNpcmNsZSBjeD0iMTgiIGN5PSI1IiByPSIzIiBmaWxsPSJjdXJyZW50Q29sb3IiLz48ZWxsaXBzZSBjeD0iMTIiIGN5PSIxMyIgcng9IjkiIHJ5PSI4IiBmaWxsPSJ3aGl0ZSIgc3Ryb2tlPSJub25lIi8+PGVsbGlwc2UgY3g9IjguNSIgY3k9IjEyIiByeD0iMi4zIiByeT0iMyIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2U9Im5vbmUiIHRyYW5zZm9ybT0icm90YXRlKDI1IDguNSAxMikiLz48ZWxsaXBzZSBjeD0iMTUuNSIgY3k9IjEyIiByeD0iMi4zIiByeT0iMyIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2U9Im5vbmUiIHRyYW5zZm9ybT0icm90YXRlKC0yNSAxNS41IDEyKSIvPjxwYXRoIGQ9Im0xMCAxNyAyIDEgMi0xIi8+PC9zeW1ib2w+CiAgPC9kZWZzPjwvc3ZnPgogIDxoZWFkZXIgY2xhc3M9InRvcGJhciI+CiAgICA8ZGl2IGNsYXNzPSJicmFuZCI+PHN2ZyBjbGFzcz0iYnJhbmQtbG9nbyIgdmlld0JveD0iMCAwIDQwIDQwIiBhcmlhLWhpZGRlbj0idHJ1ZSI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJsb2dvLWJnIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+PHN0b3Agc3RvcC1jb2xvcj0iIzFiMjc1YiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzRiNTViZCIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxyZWN0IHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcng9IjEwIiBmaWxsPSJ1cmwoI2xvZ28tYmcpIi8+PHBhdGggZD0iTTAgMjNjOS02IDE3LTMgMjUgMnMxMCAzIDE1IDN2MTJIMHoiIGZpbGw9IiM3ZjkzZTIiIG9wYWNpdHk9Ii41NSIvPjxwYXRoIGQ9Ik0wIDMwYzEzLTIgMjIgNyA0MC0xdjExSDB6IiBmaWxsPSIjYTdiNmZmIiBvcGFjaXR5PSIuNCIvPjxjaXJjbGUgY3g9IjEzIiBjeT0iMTIiIHI9IjciIGZpbGw9IiNkY2U3ZmYiLz48Y2lyY2xlIGN4PSIxNSIgY3k9IjEwIiByPSI2IiBmaWxsPSJ3aGl0ZSIgb3BhY2l0eT0iLjc1Ii8+PGNpcmNsZSBjeD0iMjgiIGN5PSI5IiByPSIxIiBmaWxsPSIjY2NkOGZmIi8+PC9zdmc+PHNwYW4gY2xhc3M9ImJyYW5kLW5hbWUiPueGiueMq+edoeecoOeuoeeQhuWQjuWPsDwvc3Bhbj48L2Rpdj4KICAgIDxidXR0b24gY2xhc3M9Imljb24tYnV0dG9uIiBpZD0iY29sbGFwc2VNZW51IiBhcmlhLWxhYmVsPSLmlLbotbfkvqfovrnoj5zljZUiIHRpdGxlPSLmlLbotbfkvqfovrnoj5zljZUiPjxzdmcgY2xhc3M9Imljb24iPjx1c2UgaHJlZj0iI2ktbWVudSIvPjwvc3ZnPjwvYnV0dG9uPjxzcGFuIGNsYXNzPSJ0b3AtaG9tZSI+5Li76aG1PC9zcGFuPjxkaXYgY2xhc3M9InRvcC1zcGFjZXIiPjwvZGl2PjxzcGFuIGNsYXNzPSJwcm90b3R5cGUtbWFyayI+5Lqk5LqS5Y6f5Z6LIMK3IOaooeaLn+aVsOaNrjwvc3Bhbj48ZGl2IGNsYXNzPSJhdmF0YXIiIGFyaWEtbGFiZWw9IueuoeeQhuWRmCI+PHN2ZyBjbGFzcz0iaWNvbiI+PHVzZSBocmVmPSIjaS1wYW5kYSIvPjwvc3ZnPjwvZGl2PjxzdmcgY2xhc3M9Imljb24gY2hldnJvbiI+PHVzZSBocmVmPSIjaS1jaGV2cm9uIi8+PC9zdmc+CiAgPC9oZWFkZXI+CiAgPGFzaWRlIGNsYXNzPSJzaWRlYmFyIiBhcmlhLWxhYmVsPSLlkI7lj7Dlr7zoiKoiPgogICAgPGRpdiBjbGFzcz0ibmF2LWl0ZW0iPjxzdmcgY2xhc3M9Imljb24iPjx1c2UgaHJlZj0iI2ktY29uZmlnIi8+PC9zdmc+PHNwYW4gY2xhc3M9Im5hdi1sYWJlbCI+5YaF5a656YWN572u566h55CGPC9zcGFuPjxzdmcgY2xhc3M9Imljb24gY2hldnJvbiI+PHVzZSBocmVmPSIjaS1jaGV2cm9uIi8+PC9zdmc+PC9kaXY+CiAgICA8ZGl2IGNsYXNzPSJuYXYtaXRlbSI+PHN2ZyBjbGFzcz0iaWNvbiI+PHVzZSBocmVmPSIjaS1vcmRlciIvPjwvc3ZnPjxzcGFuIGNsYXNzPSJuYXYtbGFiZWwiPuiuouWNleeuoeeQhjwvc3Bhbj48c3ZnIGNsYXNzPSJpY29uIGNoZXZyb24iPjx1c2UgaHJlZj0iI2ktY2hldnJvbiIvPjwvc3ZnPjwvZGl2PgogICAgPGRpdiBjbGFzcz0ibmF2LWl0ZW0iPjxzdmcgY2xhc3M9Imljb24iPjx1c2UgaHJlZj0iI2ktc2NyZWVuIi8+PC9zdmc+PHNwYW4gY2xhc3M9Im5hdi1sYWJlbCI+6L+Q6JCl6YWN572uPC9zcGFuPjxzdmcgY2xhc3M9Imljb24gY2hldnJvbiI+PHVzZSBocmVmPSIjaS1jaGV2cm9uIi8+PC9zdmc+PC9kaXY+CiAgICA8ZGl2IGNsYXNzPSJuYXYtaXRlbSI+PHN2ZyBjbGFzcz0iaWNvbiI+PHVzZSBocmVmPSIjaS1jaGFydCIvPjwvc3ZnPjxzcGFuIGNsYXNzPSJuYXYtbGFiZWwiPuaVsOaNrue7n+iuoTwvc3Bhbj48c3ZnIGNsYXNzPSJpY29uIGNoZXZyb24iPjx1c2UgaHJlZj0iI2ktY2hldnJvbiIvPjwvc3ZnPjwvZGl2PgogICAgPGRpdiBjbGFzcz0ibmF2LWl0ZW0iPjxzdmcgY2xhc3M9Imljb24iPjx1c2UgaHJlZj0iI2ktZ2VhciIvPjwvc3ZnPjxzcGFuIGNsYXNzPSJuYXYtbGFiZWwiPuermeWGheWKn+iDvemFjee9rjwvc3Bhbj48c3ZnIGNsYXNzPSJpY29uIGNoZXZyb24iPjx1c2UgaHJlZj0iI2ktY2hldnJvbiIvPjwvc3ZnPjwvZGl2PgogICAgPGRpdiBjbGFzcz0ibmF2LWl0ZW0iPjxzdmcgY2xhc3M9Imljb24iPjx1c2UgaHJlZj0iI2ktdGFnIi8+PC9zdmc+PHNwYW4gY2xhc3M9Im5hdi1sYWJlbCI+5rS75Yqo566h55CGPC9zcGFuPjxzdmcgY2xhc3M9Imljb24gY2hldnJvbiI+PHVzZSBocmVmPSIjaS1jaGV2cm9uIi8+PC9zdmc+PC9kaXY+CiAgICA8YnV0dG9uIGNsYXNzPSJuYXYtaXRlbSB1c2VyLWdyb3VwIiBpZD0idXNlckdyb3VwIiBhcmlhLWV4cGFuZGVkPSJ0cnVlIj48c3ZnIGNsYXNzPSJpY29uIj48dXNlIGhyZWY9IiNpLXVzZXIiLz48L3N2Zz48c3BhbiBjbGFzcz0ibmF2LWxhYmVsIj7nlKjmiLfnrqHnkIY8L3NwYW4+PHN2ZyBjbGFzcz0iaWNvbiBjaGV2cm9uIiBpZD0iZ3JvdXBDaGV2cm9uIiBzdHlsZT0idHJhbnNmb3JtOnJvdGF0ZSgxODBkZWcpIj48dXNlIGhyZWY9IiNpLWNoZXZyb24iLz48L3N2Zz48L2J1dHRvbj4KICAgIDxkaXYgY2xhc3M9InN1Ym1lbnUiIGlkPSJ1c2VyU3VibWVudSI+PGRpdiBjbGFzcz0ibmF2LWl0ZW0iPjxzdmcgY2xhc3M9Imljb24iPjx1c2UgaHJlZj0iI2ktZmlsZSIvPjwvc3ZnPjxzcGFuIGNsYXNzPSJuYXYtbGFiZWwiPuWxj+iUveW5v+WRijwvc3Bhbj48L2Rpdj48ZGl2IGNsYXNzPSJuYXYtaXRlbSI+PHN2ZyBjbGFzcz0iaWNvbiI+PHVzZSBocmVmPSIjaS1tYWlsIi8+PC9zdmc+PHNwYW4gY2xhc3M9Im5hdi1sYWJlbCI+55+t5L+h55m95ZCN5Y2VPC9zcGFuPjwvZGl2PjxidXR0b24gY2xhc3M9Im5hdi1pdGVtIGFjdGl2ZSIgaWQ9Im5hdlNsZWVwIiBhcmlhLWN1cnJlbnQ9InBhZ2UiIHRpdGxlPSLnlKjmiLfnnaHnnKDnm5HmtYvorrDlvZUiPjxzdmcgY2xhc3M9Imljb24iPjx1c2UgaHJlZj0iI2ktbW9vbiIvPjwvc3ZnPjxzcGFuIGNsYXNzPSJuYXYtbGFiZWwiPueUqOaIt+edoeecoOebkea1i+iusOW9lTwvc3Bhbj48L2J1dHRvbj48L2Rpdj4KICAgIDxkaXYgY2xhc3M9InNpZGViYXItYm90dG9tIj5QQU5EQSBTTEVFUDwvZGl2PgogIDwvYXNpZGU+CiAgPGRpdiBjbGFzcz0ic2hlbGwiPgogICAgPGRpdiBjbGFzcz0idGFiYmFyIj48ZGl2IGNsYXNzPSJ0YWIiPjxzdmcgY2xhc3M9Imljb24iPjx1c2UgaHJlZj0iI2ktaG9tZSIvPjwvc3ZnPummlumhtTwvZGl2PjxkaXYgY2xhc3M9InRhYiBzZWxlY3RlZCI+55So5oi3552h55yg55uR5rWL6K6w5b2VPC9kaXY+PC9kaXY+CiAgICA8bWFpbiBjbGFzcz0id29ya3NwYWNlIiBpZD0id29ya3NwYWNlIj4KICAgICAgPHNlY3Rpb24gaWQ9Imxpc3RWaWV3IiBhcmlhLWxhYmVsPSLnlKjmiLfnnaHnnKDnm5HmtYvorrDlvZXmn6Xor6IiPgogICAgICAgIDxkaXYgY2xhc3M9InBhZ2UtaGVhZGluZyI+PGRpdj48aDE+55So5oi3552h55yg55uR5rWL6K6w5b2VPC9oMT48cCBjbGFzcz0ic3VidGl0bGUiPuafpeivoueUqOaIt+eahOebkea1i+iusOW9le+8jOafpeeci+ebkea1i+acn+mXtOeahOmfs+mikeaUtuWQrOaDheWGtTwvcD48L2Rpdj48c3BhbiBjbGFzcz0idGltZXpvbmUiPjxzdmcgY2xhc3M9Imljb24iPjx1c2UgaHJlZj0iI2ktY2xvY2siLz48L3N2Zz7ljJfkuqzml7bpl7QgVVRDKzg8L3NwYW4+PC9kaXY+CiAgICAgICAgPGRpdiBjbGFzcz0iY2FyZCBxdWVyeS1jYXJkIj4KICAgICAgICAgIDxmb3JtIGlkPSJxdWVyeUZvcm0iIGNsYXNzPSJxdWVyeS1mb3JtIiBub3ZhbGlkYXRlPgogICAgICAgICAgICA8ZGl2IGNsYXNzPSJmaWVsZCI+PGxhYmVsIGZvcj0idWlkSW5wdXQiPueUqOaItyBVSUQ8L2xhYmVsPjxpbnB1dCBjbGFzcz0iaW5wdXQgdWlkLWlucHV0IiBpZD0idWlkSW5wdXQiIG5hbWU9InVpZCIgcGxhY2Vob2xkZXI9Iuivt+i+k+WFpeeUqOaIt1VJRCIgaW5wdXRtb2RlPSJudW1lcmljIiBhdXRvY29tcGxldGU9Im9mZiIgYXJpYS1yZXF1aXJlZD0idHJ1ZSI+PC9kaXY+CiAgICAgICAgICAgIDxkaXYgY2xhc3M9ImZpZWxkIj48bGFiZWwgZm9yPSJzdGFydERhdGUiPuebkea1i+aXtumXtDwvbGFiZWw+PGRpdiBjbGFzcz0iZGF0ZS1yYW5nZSI+PHN2ZyBjbGFzcz0iaWNvbiI+PHVzZSBocmVmPSIjaS1jYWxlbmRhciIvPjwvc3ZnPjxpbnB1dCB0eXBlPSJkYXRlIiBpZD0ic3RhcnREYXRlIiBuYW1lPSJzdGFydERhdGUiIGFyaWEtbGFiZWw9Iuebkea1i+W8gOWni+aXpeacnyI+PHNwYW4+6IezPC9zcGFuPjxpbnB1dCB0eXBlPSJkYXRlIiBpZD0iZW5kRGF0ZSIgbmFtZT0iZW5kRGF0ZSIgYXJpYS1sYWJlbD0i55uR5rWL5oiq5q2i5pel5pyfIj48L2Rpdj48L2Rpdj4KICAgICAgICAgICAgPGRpdiBjbGFzcz0iZm9ybS1hY3Rpb25zIj48YnV0dG9uIGNsYXNzPSJidXR0b24gcHJpbWFyeSIgdHlwZT0ic3VibWl0IiBpZD0icXVlcnlCdXR0b24iPjxzdmcgY2xhc3M9Imljb24iPjx1c2UgaHJlZj0iI2ktc2VhcmNoIi8+PC9zdmc+PHNwYW4+5p+l6K+iPC9zcGFuPjwvYnV0dG9uPjxidXR0b24gY2xhc3M9ImJ1dHRvbiIgdHlwZT0iYnV0dG9uIiBpZD0icmVzZXRCdXR0b24iPumHjee9rjwvYnV0dG9uPjwvZGl2PgogICAgICAgICAgPC9mb3JtPgogICAgICAgICAgPGRpdiBjbGFzcz0iZXJyb3IiIGlkPSJmb3JtRXJyb3IiIHJvbGU9ImFsZXJ0IiBoaWRkZW4+PHN2ZyBjbGFzcz0iaWNvbiI+PHVzZSBocmVmPSIjaS1pbmZvIi8+PC9zdmc+PHNwYW4+PC9zcGFuPjwvZGl2PgogICAgICAgICAgPGRpdiBjbGFzcz0icXVlcnktbWV0YSI+PGRpdiBjbGFzcz0iZGVtby1hY2NvdW50cyIgaWQ9ImRlbW9BY2NvdW50cyI+PHNwYW4gY2xhc3M9ImRlbW8tbGFiZWwiPuaooeaLn+i0puWPtzwvc3Bhbj48L2Rpdj48c3BhbiBjbGFzcz0icXVlcnktdGlwIj7nm5HmtYvml7bpl7Tku6XlvIDlp4vnm5HmtYvml7bpl7TkuLrlh4Y8L3NwYW4+PC9kaXY+CiAgICAgICAgPC9kaXY+CiAgICAgICAgPGRpdiBjbGFzcz0iY2FyZCByZWNvcmRzLWNhcmQiIGlkPSJyZWNvcmRzQ2FyZCIgYXJpYS1idXN5PSJmYWxzZSI+CiAgICAgICAgICA8ZGl2IGNsYXNzPSJjYXJkLWhlYWRpbmciPjxoMj7nm5HmtYvorrDlvZU8c3BhbiBjbGFzcz0iY2FyZC1jYXB0aW9uIj7ku4XlsZXnpLrlt7Lnoa7orqTjgIHlt7LmlLbpm4bnmoTmlbDmja48L3NwYW4+PC9oMj48ZGl2IGNsYXNzPSJyZXN1bHQtY29udGV4dCIgaWQ9InJlc3VsdENvbnRleHQiPjwvZGl2PjwvZGl2PgogICAgICAgICAgPGRpdiBjbGFzcz0idGFibGUtc2Nyb2xsIiBpZD0ibW9uaXRvclNjcm9sbCI+PHRhYmxlIGNsYXNzPSJkYXRhLXRhYmxlIiBpZD0ibW9uaXRvclRhYmxlIiBhcmlhLWxhYmVsPSLnm5HmtYvorrDlvZUiIGhpZGRlbj48Y29sZ3JvdXA+PGNvbCBzdHlsZT0id2lkdGg6MTM2cHgiPjxjb2wgc3R5bGU9IndpZHRoOjgycHgiPjxjb2wgc3R5bGU9IndpZHRoOjE1OHB4Ij48Y29sIHN0eWxlPSJ3aWR0aDoxNThweCI+PGNvbCBzdHlsZT0id2lkdGg6MTEycHgiPjxjb2wgc3R5bGU9IndpZHRoOjE0NHB4Ij48Y29sIHN0eWxlPSJ3aWR0aDoxNThweCI+PGNvbCBzdHlsZT0id2lkdGg6ODRweCI+PC9jb2xncm91cD48dGhlYWQ+PHRyPjx0aD7nm5HmtYvorrDlvZUgSUQ8L3RoPjx0aD7nlKjmiLcgVUlEPC90aD48dGg+5byA5aeL5pe26Ze0PC90aD48dGg+57uT5p2f5pe26Ze0PC90aD48dGg+5piv5ZCm5byC5bi45Lit5patPC90aD48dGg+6Z+z6aKR5pS25ZCs5qaC5Ya1PC90aD48dGg+5pyA5ZCO5pWw5o2u5pu05paw5pe26Ze0PC90aD48dGg+5pON5L2cPC90aD48L3RyPjwvdGhlYWQ+PHRib2R5IGlkPSJtb25pdG9yQm9keSI+PC90Ym9keT48L3RhYmxlPjxkaXYgaWQ9Im1vbml0b3JFbXB0eSI+PC9kaXY+PC9kaXY+CiAgICAgICAgICA8ZGl2IGNsYXNzPSJwYWdpbmF0aW9uIiBpZD0icGFnaW5hdGlvbiI+PC9kaXY+CiAgICAgICAgPC9kaXY+CiAgICAgICAgPGRpdiBjbGFzcz0iZm9vdGVyLW5vdGUiPuacrOWOn+Wei+S4reeahDTkuKrotKblj7flj4rlhajpg6jorrDlvZXlnYfkuLrmqKHmi5/mlbDmja7jgII8L2Rpdj4KICAgICAgPC9zZWN0aW9uPgogICAgICA8c2VjdGlvbiBpZD0iZGV0YWlsVmlldyIgYXJpYS1sYWJlbD0i552h55yg55uR5rWL6K+m5oOFIiBoaWRkZW4+CiAgICAgICAgPGRpdiBjbGFzcz0icGFnZS1oZWFkaW5nIGRldGFpbC1oZWFkaW5nIj48ZGl2PjxkaXYgY2xhc3M9ImRldGFpbC10aXRsZS1saW5lIj48YnV0dG9uIGNsYXNzPSJidXR0b24gYmFjay1idXR0b24iIGlkPSJiYWNrQnV0dG9uIj48c3ZnIGNsYXNzPSJpY29uIj48dXNlIGhyZWY9IiNpLWJhY2siLz48L3N2Zz7ov5Tlm57liJfooag8L2J1dHRvbj48aDE+552h55yg55uR5rWL6K+m5oOFPC9oMT48L2Rpdj48cCBjbGFzcz0ic3VidGl0bGUgZGV0YWlsLXN1YnRpdGxlIiBpZD0iZGV0YWlsU3VidGl0bGUiPjwvcD48L2Rpdj48c3BhbiBjbGFzcz0idGltZXpvbmUiPjxzdmcgY2xhc3M9Imljb24iPjx1c2UgaHJlZj0iI2ktY2xvY2siLz48L3N2Zz7ljJfkuqzml7bpl7QgVVRDKzg8L3NwYW4+PC9kaXY+CiAgICAgICAgPGRpdiBjbGFzcz0iY2FyZCBkZXRhaWwtY2FyZCI+PGRpdiBjbGFzcz0iY2FyZC1oZWFkaW5nIj48aDI+55uR5rWL5L+h5oGvPC9oMj48L2Rpdj48ZGwgY2xhc3M9ImRldGFpbC1ncmlkIiBpZD0iZGV0YWlsR3JpZCI+PC9kbD48ZGl2IGlkPSJpbnRlcnJ1cHRpb25Ob3RlIj48L2Rpdj48L2Rpdj4KICAgICAgICA8ZGl2IGNsYXNzPSJjYXJkIj48ZGl2IGNsYXNzPSJjYXJkLWhlYWRpbmciPjxoMj48c3ZnIGNsYXNzPSJpY29uIj48dXNlIGhyZWY9IiNpLW11c2ljIi8+PC9zdmc+6Z+z6aKR5pS25ZCs6K6w5b2VPHNwYW4gY2xhc3M9ImNhcmQtY2FwdGlvbiI+5pys5qyh55uR5rWL5pyf6Ze077yM5q+P5p2h5pKt5pS+6K6w5b2V54us56uL5bGV56S6PC9zcGFuPjwvaDI+PHNwYW4gY2xhc3M9InN1YnRpdGxlIiBpZD0iYXVkaW9Db3VudCI+PC9zcGFuPjwvZGl2PjxkaXYgY2xhc3M9ImF1ZGlvLXNjcm9sbCI+PHRhYmxlIGNsYXNzPSJkYXRhLXRhYmxlIGF1ZGlvLXRhYmxlIiBpZD0iYXVkaW9UYWJsZSIgYXJpYS1sYWJlbD0i5pys5qyh55uR5rWL5pyf6Ze055qE6Z+z6aKR5pS25ZCs6K6w5b2VIiBoaWRkZW4+PGNvbGdyb3VwPjxjb2wgc3R5bGU9IndpZHRoOjE0JSI+PGNvbCBzdHlsZT0id2lkdGg6MTAlIj48Y29sIHN0eWxlPSJ3aWR0aDoyMyUiPjxjb2wgc3R5bGU9IndpZHRoOjE4JSI+PGNvbCBzdHlsZT0id2lkdGg6MTglIj48Y29sIHN0eWxlPSJ3aWR0aDoxNyUiPjwvY29sZ3JvdXA+PHRoZWFkPjx0cj48dGg+5pKt5pS+6K6w5b2VIElEPC90aD48dGg+6Z+z6aKRIElEPC90aD48dGg+6Z+z6aKR5ZCN56ewPC90aD48dGg+5pKt5pS+5byA5aeL5pe26Ze0PC90aD48dGg+5pKt5pS+57uT5p2f5pe26Ze0PC90aD48dGg+5a6e6ZmF5pS25ZCs5pe26ZW/PC90aD48L3RyPjwvdGhlYWQ+PHRib2R5IGlkPSJhdWRpb0JvZHkiPjwvdGJvZHk+PC90YWJsZT48ZGl2IGlkPSJhdWRpb0VtcHR5Ij48L2Rpdj48L2Rpdj48ZGl2IGNsYXNzPSJhdWRpby1mb290bm90ZSI+5pS25ZCs5pe26ZW/5Lul5pKt5pS+5Zmo5a6e6ZmF5pKt5pS+5pe26Ze05Li65YeG77yM5pqC5YGc5LiO57yT5Yay5LiN6K6h5YWl44CCPC9kaXY+PC9kaXY+CiAgICAgICAgPGRpdiBjbGFzcz0iZm9vdGVyLW5vdGUiPuacrOWOn+Wei+S4reeahDTkuKrotKblj7flj4rlhajpg6jorrDlvZXlnYfkuLrmqKHmi5/mlbDmja7jgII8L2Rpdj4KICAgICAgPC9zZWN0aW9uPgogICAgPC9tYWluPgogIDwvZGl2PgogIDxkaXYgY2xhc3M9InRvYXN0IiBpZD0idG9hc3QiIHJvbGU9InN0YXR1cyIgaGlkZGVuPjwvZGl2PgogIDxzY3JpcHQgdHlwZT0iYXBwbGljYXRpb24vanNvbiIgaWQ9Im1vY2tEYXRhIj57Im1ldGFkYXRhIjp7ImRhdGFUeXBlIjoiZmljdGlvbmFsIiwiYXNPZiI6IjIwMjYtMTAtMDggMTI6MDA6MDAiLCJkZXNjcmlwdGlvbiI6IuWFqOmDqOS4uuacrOWcsOWOn+Wei+S9v+eUqOeahOiZmuaehOi0puWPt+WPiuiZmuaehOihjOS4uuaVsOaNru+8jOS4jeWvueW6lOecn+WunueUqOaIt+OAguaJgOacieaXtumXtOWdh+S4uuWMl+S6rOaXtumXtO+8iFVUQys477yJ44CC5LuF5YyF5ZCr5bey56Gu6K6k5q2j5bi457uT5p2f5oiW5byC5bi45Lit5pat55qE5Y6G5Y+y55uR5rWL77yb5LiN5YyF5ZCr5a6e5pe25oiW5byC5bi45bCa5pyq56Gu6K6k6K6w5b2V44CC6Z+z6aKRc3RhcnQvZW5k5Li65bey56Gu6K6k5aSE5LqO5pys5qyh55uR5rWL5YaF55qE5pKt5pS+6LW35q2i5pe26Ze077ybc2Vjb25kc+S4uuWunumZheaSreaUvue0r+iuoeenkuaVsO+8jHBhcnRpYWw9dHJ1ZeaXtuW6lOWxleekuuS4uuW3sumHh+mbhumDqOWIhuOAgmVuZD1udWxs5Luj6KGo55yf5a6e57uT5p2f5pe26Ze05pyq6YeH6ZuG77yM5LiN5b6X5Lul5pu05paw5pe26Ze05pu/5Luj44CC5peg5pWw5o2u54q25oCB5Y+v6YCa6L+H5pel5pyf6IyD5Zu0562b6YCJ5ryU56S644CCIn0sImFjY291bnRzIjpbeyJ1aWQiOiIxMDAwMDEiLCJsYWJlbCI6IuW4uOinhOebkea1iyIsIm5vdGUiOiLomZrmnoTotKblj7fvvJoyNuadoeato+W4uOe7k+adn+iusOW9le+8jOimhueblui3qOWknOebkea1i+OAgTIw5p2h5q+P6aG15YiG6aG15Y+K6Z+z6aKR5pqC5YGc5ZCO5oGi5aSN77yb6YOo5YiG6Z+z6aKR5a6e6ZmF5pS25ZCs5pe26ZW/55+t5LqO6LW35q2i5pe26Ze05beu44CCIiwicmVjb3JkcyI6W3siaWQiOiJTTTIwMjYxMDA3MDAxIiwidWlkIjoiMTAwMDAxIiwic3RhcnQiOiIyMDI2LTEwLTA3IDIzOjEwOjAwIiwiZW5kIjoiMjAyNi0xMC0wOCAwNzoxMDowMCIsImludGVycnVwdGVkIjpmYWxzZSwiYXVkaW9Db2xsZWN0ZWQiOnRydWUsInVwZGF0ZWRBdCI6IjIwMjYtMTAtMDggMDc6MTM6MDAiLCJpbnRlcnJ1cHRpb25SZWFzb24iOiLmnKrorrDlvZXlvILluLjkuK3mlq0iLCJhdWRpb3MiOlt7ImlkIjoiUEwyMDI2MTAwNzAwMDEiLCJhdWRpb0lkIjoiQVUwMDEiLCJuYW1lIjoi552h5YmN5pS+5p2+5byV5a+8Iiwic3RhcnQiOiIyMDI2LTEwLTA3IDIzOjEwOjAwIiwiZW5kIjoiMjAyNi0xMC0wNyAyMzoyNTowMCIsInNlY29uZHMiOjkwMCwicGFydGlhbCI6ZmFsc2V9LHsiaWQiOiJQTDIwMjYxMDA3MDAwMiIsImF1ZGlvSWQiOiJBVTAwMiIsIm5hbWUiOiLpm6jlpJznmb3lmarpn7MiLCJzdGFydCI6IjIwMjYtMTAtMDcgMjM6MjU6MDAiLCJlbmQiOiIyMDI2LTEwLTA3IDIzOjU1OjAwIiwic2Vjb25kcyI6MTgwMCwicGFydGlhbCI6ZmFsc2V9LHsiaWQiOiJQTDIwMjYxMDA4MDAwMyIsImF1ZGlvSWQiOiJBVTAwMyIsIm5hbWUiOiLmt7Hmnpfovbvpo44iLCJzdGFydCI6IjIwMjYtMTAtMDggMDA6MTA6MDAiLCJlbmQiOiIyMDI2LTEwLTA4IDAwOjMwOjAwIiwic2Vjb25kcyI6MTIwMCwicGFydGlhbCI6ZmFsc2V9XX0seyJpZCI6IlNNMjAyNjEwMDYwMDIiLCJ1aWQiOiIxMDAwMDEiLCJzdGFydCI6IjIwMjYtMTAtMDYgMjM6MTA6MDAiLCJlbmQiOiIyMDI2LTEwLTA3IDA3OjE1OjAwIiwiaW50ZXJydXB0ZWQiOmZhbHNlLCJhdWRpb0NvbGxlY3RlZCI6dHJ1ZSwidXBkYXRlZEF0IjoiMjAyNi0xMC0wNyAwNzoxODowMCIsImludGVycnVwdGlvblJlYXNvbiI6IuacquiusOW9leW8guW4uOS4reaWrSIsImF1ZGlvcyI6W3siaWQiOiJQTDIwMjYxMDA2MDAwNCIsImF1ZGlvSWQiOiJBVTAwMSIsIm5hbWUiOiLnnaHliY3mlL7mnb7lvJXlr7wiLCJzdGFydCI6IjIwMjYtMTAtMDYgMjM6MTA6MDAiLCJlbmQiOiIyMDI2LTEwLTA2IDIzOjI1OjAwIiwic2Vjb25kcyI6OTAwLCJwYXJ0aWFsIjpmYWxzZX0seyJpZCI6IlBMMjAyNjEwMDYwMDA1IiwiYXVkaW9JZCI6IkFVMDAyIiwibmFtZSI6IumbqOWknOeZveWZqumfsyIsInN0YXJ0IjoiMjAyNi0xMC0wNiAyMzoyNTowMCIsImVuZCI6IjIwMjYtMTAtMDYgMjM6NTU6MDAiLCJzZWNvbmRzIjoxNTYwLCJwYXJ0aWFsIjpmYWxzZX1dfSx7ImlkIjoiU00yMDI2MTAwNTAwMyIsInVpZCI6IjEwMDAwMSIsInN0YXJ0IjoiMjAyNi0xMC0wNSAyMzoxMDowMCIsImVuZCI6IjIwMjYtMTAtMDYgMDc6MjA6MDAiLCJpbnRlcnJ1cHRlZCI6ZmFsc2UsImF1ZGlvQ29sbGVjdGVkIjp0cnVlLCJ1cGRhdGVkQXQiOiIyMDI2LTEwLTA2IDA3OjIzOjAwIiwiaW50ZXJydXB0aW9uUmVhc29uIjoi5pyq6K6w5b2V5byC5bi45Lit5patIiwiYXVkaW9zIjpbeyJpZCI6IlBMMjAyNjEwMDUwMDA2IiwiYXVkaW9JZCI6IkFVMDAxIiwibmFtZSI6IuedoeWJjeaUvuadvuW8leWvvCIsInN0YXJ0IjoiMjAyNi0xMC0wNSAyMzoxMDowMCIsImVuZCI6IjIwMjYtMTAtMDUgMjM6MjU6MDAiLCJzZWNvbmRzIjo5MDAsInBhcnRpYWwiOmZhbHNlfSx7ImlkIjoiUEwyMDI2MTAwNTAwMDciLCJhdWRpb0lkIjoiQVUwMDIiLCJuYW1lIjoi6Zuo5aSc55m95Zmq6Z+zIiwic3RhcnQiOiIyMDI2LTEwLTA1IDIzOjI1OjAwIiwiZW5kIjoiMjAyNi0xMC0wNSAyMzo1NTowMCIsInNlY29uZHMiOjE4MDAsInBhcnRpYWwiOmZhbHNlfV19LHsiaWQiOiJTTTIwMjYxMDA0MDA0IiwidWlkIjoiMTAwMDAxIiwic3RhcnQiOiIyMDI2LTEwLTA0IDIzOjEwOjAwIiwiZW5kIjoiMjAyNi0xMC0wNSAwNzoxMDowMCIsImludGVycnVwdGVkIjpmYWxzZSwiYXVkaW9Db2xsZWN0ZWQiOnRydWUsInVwZGF0ZWRBdCI6IjIwMjYtMTAtMDUgMDc6MTM6MDAiLCJpbnRlcnJ1cHRpb25SZWFzb24iOiLmnKrorrDlvZXlvILluLjkuK3mlq0iLCJhdWRpb3MiOlt7ImlkIjoiUEwyMDI2MTAwNDAwMDgiLCJhdWRpb0lkIjoiQVUwMDEiLCJuYW1lIjoi552h5YmN5pS+5p2+5byV5a+8Iiwic3RhcnQiOiIyMDI2LTEwLTA0IDIzOjEwOjAwIiwiZW5kIjoiMjAyNi0xMC0wNCAyMzoyNTowMCIsInNlY29uZHMiOjkwMCwicGFydGlhbCI6ZmFsc2V9LHsiaWQiOiJQTDIwMjYxMDA0MDAwOSIsImF1ZGlvSWQiOiJBVTAwMiIsIm5hbWUiOiLpm6jlpJznmb3lmarpn7MiLCJzdGFydCI6IjIwMjYtMTAtMDQgMjM6MjU6MDAiLCJlbmQiOiIyMDI2LTEwLTA0IDIzOjU1OjAwIiwic2Vjb25kcyI6MTgwMCwicGFydGlhbCI6ZmFsc2V9XX0seyJpZCI6IlNNMjAyNjEwMDMwMDUiLCJ1aWQiOiIxMDAwMDEiLCJzdGFydCI6IjIwMjYtMTAtMDMgMjM6MTA6MDAiLCJlbmQiOiIyMDI2LTEwLTA0IDA3OjE1OjAwIiwiaW50ZXJydXB0ZWQiOmZhbHNlLCJhdWRpb0NvbGxlY3RlZCI6dHJ1ZSwidXBkYXRlZEF0IjoiMjAyNi0xMC0wNCAwNzoxODowMCIsImludGVycnVwdGlvblJlYXNvbiI6IuacquiusOW9leW8guW4uOS4reaWrSIsImF1ZGlvcyI6W3siaWQiOiJQTDIwMjYxMDAzMDAxMCIsImF1ZGlvSWQiOiJBVTAwMSIsIm5hbWUiOiLnnaHliY3mlL7mnb7lvJXlr7wiLCJzdGFydCI6IjIwMjYtMTAtMDMgMjM6MTA6MDAiLCJlbmQiOiIyMDI2LTEwLTAzIDIzOjI1OjAwIiwic2Vjb25kcyI6OTAwLCJwYXJ0aWFsIjpmYWxzZX0seyJpZCI6IlBMMjAyNjEwMDMwMDExIiwiYXVkaW9JZCI6IkFVMDAyIiwibmFtZSI6IumbqOWknOeZveWZqumfsyIsInN0YXJ0IjoiMjAyNi0xMC0wMyAyMzoyNTowMCIsImVuZCI6IjIwMjYtMTAtMDMgMjM6NTU6MDAiLCJzZWNvbmRzIjoxODAwLCJwYXJ0aWFsIjpmYWxzZX1dfSx7ImlkIjoiU00yMDI2MTAwMjAwNiIsInVpZCI6IjEwMDAwMSIsInN0YXJ0IjoiMjAyNi0xMC0wMiAyMzoxMDowMCIsImVuZCI6IjIwMjYtMTAtMDMgMDc6MjA6MDAiLCJpbnRlcnJ1cHRlZCI6ZmFsc2UsImF1ZGlvQ29sbGVjdGVkIjp0cnVlLCJ1cGRhdGVkQXQiOiIyMDI2LTEwLTAzIDA3OjIzOjAwIiwiaW50ZXJydXB0aW9uUmVhc29uIjoi5pyq6K6w5b2V5byC5bi45Lit5patIiwiYXVkaW9zIjpbeyJpZCI6IlBMMjAyNjEwMDIwMDEyIiwiYXVkaW9JZCI6IkFVMDAxIiwibmFtZSI6IuedoeWJjeaUvuadvuW8leWvvCIsInN0YXJ0IjoiMjAyNi0xMC0wMiAyMzoxMDowMCIsImVuZCI6IjIwMjYtMTAtMDIgMjM6MjU6MDAiLCJzZWNvbmRzIjo5MDAsInBhcnRpYWwiOmZhbHNlfSx7ImlkIjoiUEwyMDI2MTAwMjAwMTMiLCJhdWRpb0lkIjoiQVUwMDIiLCJuYW1lIjoi6Zuo5aSc55m95Zmq6Z+zIiwic3RhcnQiOiIyMDI2LTEwLTAyIDIzOjI1OjAwIiwiZW5kIjoiMjAyNi0xMC0wMiAyMzo1NTowMCIsInNlY29uZHMiOjE1NjAsInBhcnRpYWwiOmZhbHNlfSx7ImlkIjoiUEwyMDI2MTAwMzAwMTQiLCJhdWRpb0lkIjoiQVUwMDMiLCJuYW1lIjoi5rex5p6X6L276aOOIiwic3RhcnQiOiIyMDI2LTEwLTAzIDAwOjEwOjAwIiwiZW5kIjoiMjAyNi0xMC0wMyAwMDozMDowMCIsInNlY29uZHMiOjEyMDAsInBhcnRpYWwiOmZhbHNlfV19LHsiaWQiOiJTTTIwMjYxMDAxMDA3IiwidWlkIjoiMTAwMDAxIiwic3RhcnQiOiIyMDI2LTEwLTAxIDIzOjEwOjAwIiwiZW5kIjoiMjAyNi0xMC0wMiAwNzoxMDowMCIsImludGVycnVwdGVkIjpmYWxzZSwiYXVkaW9Db2xsZWN0ZWQiOnRydWUsInVwZGF0ZWRBdCI6IjIwMjYtMTAtMDIgMDc6MTM6MDAiLCJpbnRlcnJ1cHRpb25SZWFzb24iOiLmnKrorrDlvZXlvILluLjkuK3mlq0iLCJhdWRpb3MiOlt7ImlkIjoiUEwyMDI2MTAwMTAwMTUiLCJhdWRpb0lkIjoiQVUwMDEiLCJuYW1lIjoi552h5YmN5pS+5p2+5byV5a+8Iiwic3RhcnQiOiIyMDI2LTEwLTAxIDIzOjEwOjAwIiwiZW5kIjoiMjAyNi0xMC0wMSAyMzoyNTowMCIsInNlY29uZHMiOjkwMCwicGFydGlhbCI6ZmFsc2V9LHsiaWQiOiJQTDIwMjYxMDAxMDAxNiIsImF1ZGlvSWQiOiJBVTAwMiIsIm5hbWUiOiLpm6jlpJznmb3lmarpn7MiLCJzdGFydCI6IjIwMjYtMTAtMDEgMjM6MjU6MDAiLCJlbmQiOiIyMDI2LTEwLTAxIDIzOjU1OjAwIiwic2Vjb25kcyI6MTgwMCwicGFydGlhbCI6ZmFsc2V9XX0seyJpZCI6IlNNMjAyNjA5MzAwMDgiLCJ1aWQiOiIxMDAwMDEiLCJzdGFydCI6IjIwMjYtMDktMzAgMjM6MTA6MDAiLCJlbmQiOiIyMDI2LTEwLTAxIDA3OjE1OjAwIiwiaW50ZXJydXB0ZWQiOmZhbHNlLCJhdWRpb0NvbGxlY3RlZCI6dHJ1ZSwidXBkYXRlZEF0IjoiMjAyNi0xMC0wMSAwNzoxODowMCIsImludGVycnVwdGlvblJlYXNvbiI6IuacquiusOW9leW8guW4uOS4reaWrSIsImF1ZGlvcyI6W3siaWQiOiJQTDIwMjYwOTMwMDAxNyIsImF1ZGlvSWQiOiJBVTAwMSIsIm5hbWUiOiLnnaHliY3mlL7mnb7lvJXlr7wiLCJzdGFydCI6IjIwMjYtMDktMzAgMjM6MTA6MDAiLCJlbmQiOiIyMDI2LTA5LTMwIDIzOjI1OjAwIiwic2Vjb25kcyI6OTAwLCJwYXJ0aWFsIjpmYWxzZX0seyJpZCI6IlBMMjAyNjA5MzAwMDE4IiwiYXVkaW9JZCI6IkFVMDAyIiwibmFtZSI6IumbqOWknOeZveWZqumfsyIsInN0YXJ0IjoiMjAyNi0wOS0zMCAyMzoyNTowMCIsImVuZCI6IjIwMjYtMDktMzAgMjM6NTU6MDAiLCJzZWNvbmRzIjoxODAwLCJwYXJ0aWFsIjpmYWxzZX1dfSx7ImlkIjoiU00yMDI2MDkyOTAwOSIsInVpZCI6IjEwMDAwMSIsInN0YXJ0IjoiMjAyNi0wOS0yOSAyMzoxMDowMCIsImVuZCI6IjIwMjYtMDktMzAgMDc6MjA6MDAiLCJpbnRlcnJ1cHRlZCI6ZmFsc2UsImF1ZGlvQ29sbGVjdGVkIjp0cnVlLCJ1cGRhdGVkQXQiOiIyMDI2LTA5LTMwIDA3OjIzOjAwIiwiaW50ZXJydXB0aW9uUmVhc29uIjoi5pyq6K6w5b2V5byC5bi45Lit5patIiwiYXVkaW9zIjpbeyJpZCI6IlBMMjAyNjA5MjkwMDE5IiwiYXVkaW9JZCI6IkFVMDAxIiwibmFtZSI6IuedoeWJjeaUvuadvuW8leWvvCIsInN0YXJ0IjoiMjAyNi0wOS0yOSAyMzoxMDowMCIsImVuZCI6IjIwMjYtMDktMjkgMjM6MjU6MDAiLCJzZWNvbmRzIjo5MDAsInBhcnRpYWwiOmZhbHNlfSx7ImlkIjoiUEwyMDI2MDkyOTAwMjAiLCJhdWRpb0lkIjoiQVUwMDIiLCJuYW1lIjoi6Zuo5aSc55m95Zmq6Z+zIiwic3RhcnQiOiIyMDI2LTA5LTI5IDIzOjI1OjAwIiwiZW5kIjoiMjAyNi0wOS0yOSAyMzo1NTowMCIsInNlY29uZHMiOjE4MDAsInBhcnRpYWwiOmZhbHNlfV19LHsiaWQiOiJTTTIwMjYwOTI4MDEwIiwidWlkIjoiMTAwMDAxIiwic3RhcnQiOiIyMDI2LTA5LTI4IDIzOjEwOjAwIiwiZW5kIjoiMjAyNi0wOS0yOSAwNzoxMDowMCIsImludGVycnVwdGVkIjpmYWxzZSwiYXVkaW9Db2xsZWN0ZWQiOnRydWUsInVwZGF0ZWRBdCI6IjIwMjYtMDktMjkgMDc6MTM6MDAiLCJpbnRlcnJ1cHRpb25SZWFzb24iOiLmnKrorrDlvZXlvILluLjkuK3mlq0iLCJhdWRpb3MiOlt7ImlkIjoiUEwyMDI2MDkyODAwMjEiLCJhdWRpb0lkIjoiQVUwMDEiLCJuYW1lIjoi552h5YmN5pS+5p2+5byV5a+8Iiwic3RhcnQiOiIyMDI2LTA5LTI4IDIzOjEwOjAwIiwiZW5kIjoiMjAyNi0wOS0yOCAyMzoyNTowMCIsInNlY29uZHMiOjkwMCwicGFydGlhbCI6ZmFsc2V9LHsiaWQiOiJQTDIwMjYwOTI4MDAyMiIsImF1ZGlvSWQiOiJBVTAwMiIsIm5hbWUiOiLpm6jlpJznmb3lmarpn7MiLCJzdGFydCI6IjIwMjYtMDktMjggMjM6MjU6MDAiLCJlbmQiOiIyMDI2LTA5LTI4IDIzOjU1OjAwIiwic2Vjb25kcyI6MTU2MCwicGFydGlhbCI6ZmFsc2V9XX0seyJpZCI6IlNNMjAyNjA5MjcwMTEiLCJ1aWQiOiIxMDAwMDEiLCJzdGFydCI6IjIwMjYtMDktMjcgMjM6MTA6MDAiLCJlbmQiOiIyMDI2LTA5LTI4IDA3OjE1OjAwIiwiaW50ZXJydXB0ZWQiOmZhbHNlLCJhdWRpb0NvbGxlY3RlZCI6dHJ1ZSwidXBkYXRlZEF0IjoiMjAyNi0wOS0yOCAwNzoxODowMCIsImludGVycnVwdGlvblJlYXNvbiI6IuacquiusOW9leW8guW4uOS4reaWrSIsImF1ZGlvcyI6W3siaWQiOiJQTDIwMjYwOTI3MDAyMyIsImF1ZGlvSWQiOiJBVTAwMSIsIm5hbWUiOiLnnaHliY3mlL7mnb7lvJXlr7wiLCJzdGFydCI6IjIwMjYtMDktMjcgMjM6MTA6MDAiLCJlbmQiOiIyMDI2LTA5LTI3IDIzOjI1OjAwIiwic2Vjb25kcyI6OTAwLCJwYXJ0aWFsIjpmYWxzZX0seyJpZCI6IlBMMjAyNjA5MjcwMDI0IiwiYXVkaW9JZCI6IkFVMDAyIiwibmFtZSI6IumbqOWknOeZveWZqumfsyIsInN0YXJ0IjoiMjAyNi0wOS0yNyAyMzoyNTowMCIsImVuZCI6IjIwMjYtMDktMjcgMjM6NTU6MDAiLCJzZWNvbmRzIjoxODAwLCJwYXJ0aWFsIjpmYWxzZX0seyJpZCI6IlBMMjAyNjA5MjgwMDI1IiwiYXVkaW9JZCI6IkFVMDAzIiwibmFtZSI6Iua3seael+i9u+mjjiIsInN0YXJ0IjoiMjAyNi0wOS0yOCAwMDoxMDowMCIsImVuZCI6IjIwMjYtMDktMjggMDA6MzA6MDAiLCJzZWNvbmRzIjoxMjAwLCJwYXJ0aWFsIjpmYWxzZX1dfSx7ImlkIjoiU00yMDI2MDkyNjAxMiIsInVpZCI6IjEwMDAwMSIsInN0YXJ0IjoiMjAyNi0wOS0yNiAyMzoxMDowMCIsImVuZCI6IjIwMjYtMDktMjcgMDc6MjA6MDAiLCJpbnRlcnJ1cHRlZCI6ZmFsc2UsImF1ZGlvQ29sbGVjdGVkIjp0cnVlLCJ1cGRhdGVkQXQiOiIyMDI2LTA5LTI3IDA3OjIzOjAwIiwiaW50ZXJydXB0aW9uUmVhc29uIjoi5pyq6K6w5b2V5byC5bi45Lit5patIiwiYXVkaW9zIjpbeyJpZCI6IlBMMjAyNjA5MjYwMDI2IiwiYXVkaW9JZCI6IkFVMDAxIiwibmFtZSI6IuedoeWJjeaUvuadvuW8leWvvCIsInN0YXJ0IjoiMjAyNi0wOS0yNiAyMzoxMDowMCIsImVuZCI6IjIwMjYtMDktMjYgMjM6MjU6MDAiLCJzZWNvbmRzIjo5MDAsInBhcnRpYWwiOmZhbHNlfSx7ImlkIjoiUEwyMDI2MDkyNjAwMjciLCJhdWRpb0lkIjoiQVUwMDIiLCJuYW1lIjoi6Zuo5aSc55m95Zmq6Z+zIiwic3RhcnQiOiIyMDI2LTA5LTI2IDIzOjI1OjAwIiwiZW5kIjoiMjAyNi0wOS0yNiAyMzo1NTowMCIsInNlY29uZHMiOjE4MDAsInBhcnRpYWwiOmZhbHNlfV19LHsiaWQiOiJTTTIwMjYwOTI1MDEzIiwidWlkIjoiMTAwMDAxIiwic3RhcnQiOiIyMDI2LTA5LTI1IDIzOjEwOjAwIiwiZW5kIjoiMjAyNi0wOS0yNiAwNzoxMDowMCIsImludGVycnVwdGVkIjpmYWxzZSwiYXVkaW9Db2xsZWN0ZWQiOnRydWUsInVwZGF0ZWRBdCI6IjIwMjYtMDktMjYgMDc6MTM6MDAiLCJpbnRlcnJ1cHRpb25SZWFzb24iOiLmnKrorrDlvZXlvILluLjkuK3mlq0iLCJhdWRpb3MiOlt7ImlkIjoiUEwyMDI2MDkyNTAwMjgiLCJhdWRpb0lkIjoiQVUwMDEiLCJuYW1lIjoi552h5YmN5pS+5p2+5byV5a+8Iiwic3RhcnQiOiIyMDI2LTA5LTI1IDIzOjEwOjAwIiwiZW5kIjoiMjAyNi0wOS0yNSAyMzoyNTowMCIsInNlY29uZHMiOjkwMCwicGFydGlhbCI6ZmFsc2V9LHsiaWQiOiJQTDIwMjYwOTI1MDAyOSIsImF1ZGlvSWQiOiJBVTAwMiIsIm5hbWUiOiLpm6jlpJznmb3lmarpn7MiLCJzdGFydCI6IjIwMjYtMDktMjUgMjM6MjU6MDAiLCJlbmQiOiIyMDI2LTA5LTI1IDIzOjU1OjAwIiwic2Vjb25kcyI6MTgwMCwicGFydGlhbCI6ZmFsc2V9XX0seyJpZCI6IlNNMjAyNjA5MjQwMTQiLCJ1aWQiOiIxMDAwMDEiLCJzdGFydCI6IjIwMjYtMDktMjQgMjM6MTA6MDAiLCJlbmQiOiIyMDI2LTA5LTI1IDA3OjE1OjAwIiwiaW50ZXJydXB0ZWQiOmZhbHNlLCJhdWRpb0NvbGxlY3RlZCI6dHJ1ZSwidXBkYXRlZEF0IjoiMjAyNi0wOS0yNSAwNzoxODowMCIsImludGVycnVwdGlvblJlYXNvbiI6IuacquiusOW9leW8guW4uOS4reaWrSIsImF1ZGlvcyI6W3siaWQiOiJQTDIwMjYwOTI0MDAzMCIsImF1ZGlvSWQiOiJBVTAwMSIsIm5hbWUiOiLnnaHliY3mlL7mnb7lvJXlr7wiLCJzdGFydCI6IjIwMjYtMDktMjQgMjM6MTA6MDAiLCJlbmQiOiIyMDI2LTA5LTI0IDIzOjI1OjAwIiwic2Vjb25kcyI6OTAwLCJwYXJ0aWFsIjpmYWxzZX0seyJpZCI6IlBMMjAyNjA5MjQwMDMxIiwiYXVkaW9JZCI6IkFVMDAyIiwibmFtZSI6IumbqOWknOeZveWZqumfsyIsInN0YXJ0IjoiMjAyNi0wOS0yNCAyMzoyNTowMCIsImVuZCI6IjIwMjYtMDktMjQgMjM6NTU6MDAiLCJzZWNvbmRzIjoxNTYwLCJwYXJ0aWFsIjpmYWxzZX1dfSx7ImlkIjoiU00yMDI2MDkyMzAxNSIsInVpZCI6IjEwMDAwMSIsInN0YXJ0IjoiMjAyNi0wOS0yMyAyMzoxMDowMCIsImVuZCI6IjIwMjYtMDktMjQgMDc6MjA6MDAiLCJpbnRlcnJ1cHRlZCI6ZmFsc2UsImF1ZGlvQ29sbGVjdGVkIjp0cnVlLCJ1cGRhdGVkQXQiOiIyMDI2LTA5LTI0IDA3OjIzOjAwIiwiaW50ZXJydXB0aW9uUmVhc29uIjoi5pyq6K6w5b2V5byC5bi45Lit5patIiwiYXVkaW9zIjpbeyJpZCI6IlBMMjAyNjA5MjMwMDMyIiwiYXVkaW9JZCI6IkFVMDAxIiwibmFtZSI6IuedoeWJjeaUvuadvuW8leWvvCIsInN0YXJ0IjoiMjAyNi0wOS0yMyAyMzoxMDowMCIsImVuZCI6IjIwMjYtMDktMjMgMjM6MjU6MDAiLCJzZWNvbmRzIjo5MDAsInBhcnRpYWwiOmZhbHNlfSx7ImlkIjoiUEwyMDI2MDkyMzAwMzMiLCJhdWRpb0lkIjoiQVUwMDIiLCJuYW1lIjoi6Zuo5aSc55m95Zmq6Z+zIiwic3RhcnQiOiIyMDI2LTA5LTIzIDIzOjI1OjAwIiwiZW5kIjoiMjAyNi0wOS0yMyAyMzo1NTowMCIsInNlY29uZHMiOjE4MDAsInBhcnRpYWwiOmZhbHNlfV19LHsiaWQiOiJTTTIwMjYwOTIyMDE2IiwidWlkIjoiMTAwMDAxIiwic3RhcnQiOiIyMDI2LTA5LTIyIDIzOjEwOjAwIiwiZW5kIjoiMjAyNi0wOS0yMyAwNzoxMDowMCIsImludGVycnVwdGVkIjpmYWxzZSwiYXVkaW9Db2xsZWN0ZWQiOnRydWUsInVwZGF0ZWRBdCI6IjIwMjYtMDktMjMgMDc6MTM6MDAiLCJpbnRlcnJ1cHRpb25SZWFzb24iOiLmnKrorrDlvZXlvILluLjkuK3mlq0iLCJhdWRpb3MiOlt7ImlkIjoiUEwyMDI2MDkyMjAwMzQiLCJhdWRpb0lkIjoiQVUwMDEiLCJuYW1lIjoi552h5YmN5pS+5p2+5byV5a+8Iiwic3RhcnQiOiIyMDI2LTA5LTIyIDIzOjEwOjAwIiwiZW5kIjoiMjAyNi0wOS0yMiAyMzoyNTowMCIsInNlY29uZHMiOjkwMCwicGFydGlhbCI6ZmFsc2V9LHsiaWQiOiJQTDIwMjYwOTIyMDAzNSIsImF1ZGlvSWQiOiJBVTAwMiIsIm5hbWUiOiLpm6jlpJznmb3lmarpn7MiLCJzdGFydCI6IjIwMjYtMDktMjIgMjM6MjU6MDAiLCJlbmQiOiIyMDI2LTA5LTIyIDIzOjU1OjAwIiwic2Vjb25kcyI6MTgwMCwicGFydGlhbCI6ZmFsc2V9LHsiaWQiOiJQTDIwMjYwOTIzMDAzNiIsImF1ZGlvSWQiOiJBVTAwMyIsIm5hbWUiOiLmt7Hmnpfovbvpo44iLCJzdGFydCI6IjIwMjYtMDktMjMgMDA6MTA6MDAiLCJlbmQiOiIyMDI2LTA5LTIzIDAwOjMwOjAwIiwic2Vjb25kcyI6MTIwMCwicGFydGlhbCI6ZmFsc2V9XX0seyJpZCI6IlNNMjAyNjA5MjEwMTciLCJ1aWQiOiIxMDAwMDEiLCJzdGFydCI6IjIwMjYtMDktMjEgMjM6MTA6MDAiLCJlbmQiOiIyMDI2LTA5LTIyIDA3OjE1OjAwIiwiaW50ZXJydXB0ZWQiOmZhbHNlLCJhdWRpb0NvbGxlY3RlZCI6dHJ1ZSwidXBkYXRlZEF0IjoiMjAyNi0wOS0yMiAwNzoxODowMCIsImludGVycnVwdGlvblJlYXNvbiI6IuacquiusOW9leW8guW4uOS4reaWrSIsImF1ZGlvcyI6W3siaWQiOiJQTDIwMjYwOTIxMDAzNyIsImF1ZGlvSWQiOiJBVTAwMSIsIm5hbWUiOiLnnaHliY3mlL7mnb7lvJXlr7wiLCJzdGFydCI6IjIwMjYtMDktMjEgMjM6MTA6MDAiLCJlbmQiOiIyMDI2LTA5LTIxIDIzOjI1OjAwIiwic2Vjb25kcyI6OTAwLCJwYXJ0aWFsIjpmYWxzZX0seyJpZCI6IlBMMjAyNjA5MjEwMDM4IiwiYXVkaW9JZCI6IkFVMDAyIiwibmFtZSI6IumbqOWknOeZveWZqumfsyIsInN0YXJ0IjoiMjAyNi0wOS0yMSAyMzoyNTowMCIsImVuZCI6IjIwMjYtMDktMjEgMjM6NTU6MDAiLCJzZWNvbmRzIjoxODAwLCJwYXJ0aWFsIjpmYWxzZX1dfSx7ImlkIjoiU00yMDI2MDkyMDAxOCIsInVpZCI6IjEwMDAwMSIsInN0YXJ0IjoiMjAyNi0wOS0yMCAyMzoxMDowMCIsImVuZCI6IjIwMjYtMDktMjEgMDc6MjA6MDAiLCJpbnRlcnJ1cHRlZCI6ZmFsc2UsImF1ZGlvQ29sbGVjdGVkIjp0cnVlLCJ1cGRhdGVkQXQiOiIyMDI2LTA5LTIxIDA3OjIzOjAwIiwiaW50ZXJydXB0aW9uUmVhc29uIjoi5pyq6K6w5b2V5byC5bi45Lit5patIiwiYXVkaW9zIjpbeyJpZCI6IlBMMjAyNjA5MjAwMDM5IiwiYXVkaW9JZCI6IkFVMDAxIiwibmFtZSI6IuedoeWJjeaUvuadvuW8leWvvCIsInN0YXJ0IjoiMjAyNi0wOS0yMCAyMzoxMDowMCIsImVuZCI6IjIwMjYtMDktMjAgMjM6MjU6MDAiLCJzZWNvbmRzIjo5MDAsInBhcnRpYWwiOmZhbHNlfSx7ImlkIjoiUEwyMDI2MDkyMDAwNDAiLCJhdWRpb0lkIjoiQVUwMDIiLCJuYW1lIjoi6Zuo5aSc55m95Zmq6Z+zIiwic3RhcnQiOiIyMDI2LTA5LTIwIDIzOjI1OjAwIiwiZW5kIjoiMjAyNi0wOS0yMCAyMzo1NTowMCIsInNlY29uZHMiOjE1NjAsInBhcnRpYWwiOmZhbHNlfV19LHsiaWQiOiJTTTIwMjYwOTE5MDE5IiwidWlkIjoiMTAwMDAxIiwic3RhcnQiOiIyMDI2LTA5LTE5IDIzOjEwOjAwIiwiZW5kIjoiMjAyNi0wOS0yMCAwNzoxMDowMCIsImludGVycnVwdGVkIjpmYWxzZSwiYXVkaW9Db2xsZWN0ZWQiOnRydWUsInVwZGF0ZWRBdCI6IjIwMjYtMDktMjAgMDc6MTM6MDAiLCJpbnRlcnJ1cHRpb25SZWFzb24iOiLmnKrorrDlvZXlvILluLjkuK3mlq0iLCJhdWRpb3MiOlt7ImlkIjoiUEwyMDI2MDkxOTAwNDEiLCJhdWRpb0lkIjoiQVUwMDEiLCJuYW1lIjoi552h5YmN5pS+5p2+5byV5a+8Iiwic3RhcnQiOiIyMDI2LTA5LTE5IDIzOjEwOjAwIiwiZW5kIjoiMjAyNi0wOS0xOSAyMzoyNTowMCIsInNlY29uZHMiOjkwMCwicGFydGlhbCI6ZmFsc2V9LHsiaWQiOiJQTDIwMjYwOTE5MDA0MiIsImF1ZGlvSWQiOiJBVTAwMiIsIm5hbWUiOiLpm6jlpJznmb3lmarpn7MiLCJzdGFydCI6IjIwMjYtMDktMTkgMjM6MjU6MDAiLCJlbmQiOiIyMDI2LTA5LTE5IDIzOjU1OjAwIiwic2Vjb25kcyI6MTgwMCwicGFydGlhbCI6ZmFsc2V9XX0seyJpZCI6IlNNMjAyNjA5MTgwMjAiLCJ1aWQiOiIxMDAwMDEiLCJzdGFydCI6IjIwMjYtMDktMTggMjM6MTA6MDAiLCJlbmQiOiIyMDI2LTA5LTE5IDA3OjE1OjAwIiwiaW50ZXJydXB0ZWQiOmZhbHNlLCJhdWRpb0NvbGxlY3RlZCI6dHJ1ZSwidXBkYXRlZEF0IjoiMjAyNi0wOS0xOSAwNzoxODowMCIsImludGVycnVwdGlvblJlYXNvbiI6IuacquiusOW9leW8guW4uOS4reaWrSIsImF1ZGlvcyI6W3siaWQiOiJQTDIwMjYwOTE4MDA0MyIsImF1ZGlvSWQiOiJBVTAwMSIsIm5hbWUiOiLnnaHliY3mlL7mnb7lvJXlr7wiLCJzdGFydCI6IjIwMjYtMDktMTggMjM6MTA6MDAiLCJlbmQiOiIyMDI2LTA5LTE4IDIzOjI1OjAwIiwic2Vjb25kcyI6OTAwLCJwYXJ0aWFsIjpmYWxzZX0seyJpZCI6IlBMMjAyNjA5MTgwMDQ0IiwiYXVkaW9JZCI6IkFVMDAyIiwibmFtZSI6IumbqOWknOeZveWZqumfsyIsInN0YXJ0IjoiMjAyNi0wOS0xOCAyMzoyNTowMCIsImVuZCI6IjIwMjYtMDktMTggMjM6NTU6MDAiLCJzZWNvbmRzIjoxODAwLCJwYXJ0aWFsIjpmYWxzZX1dfSx7ImlkIjoiU00yMDI2MDkxNzAyMSIsInVpZCI6IjEwMDAwMSIsInN0YXJ0IjoiMjAyNi0wOS0xNyAyMzoxMDowMCIsImVuZCI6IjIwMjYtMDktMTggMDc6MjA6MDAiLCJpbnRlcnJ1cHRlZCI6ZmFsc2UsImF1ZGlvQ29sbGVjdGVkIjp0cnVlLCJ1cGRhdGVkQXQiOiIyMDI2LTA5LTE4IDA3OjIzOjAwIiwiaW50ZXJydXB0aW9uUmVhc29uIjoi5pyq6K6w5b2V5byC5bi45Lit5patIiwiYXVkaW9zIjpbeyJpZCI6IlBMMjAyNjA5MTcwMDQ1IiwiYXVkaW9JZCI6IkFVMDAxIiwibmFtZSI6IuedoeWJjeaUvuadvuW8leWvvCIsInN0YXJ0IjoiMjAyNi0wOS0xNyAyMzoxMDowMCIsImVuZCI6IjIwMjYtMDktMTcgMjM6MjU6MDAiLCJzZWNvbmRzIjo5MDAsInBhcnRpYWwiOmZhbHNlfSx7ImlkIjoiUEwyMDI2MDkxNzAwNDYiLCJhdWRpb0lkIjoiQVUwMDIiLCJuYW1lIjoi6Zuo5aSc55m95Zmq6Z+zIiwic3RhcnQiOiIyMDI2LTA5LTE3IDIzOjI1OjAwIiwiZW5kIjoiMjAyNi0wOS0xNyAyMzo1NTowMCIsInNlY29uZHMiOjE4MDAsInBhcnRpYWwiOmZhbHNlfSx7ImlkIjoiUEwyMDI2MDkxODAwNDciLCJhdWRpb0lkIjoiQVUwMDMiLCJuYW1lIjoi5rex5p6X6L276aOOIiwic3RhcnQiOiIyMDI2LTA5LTE4IDAwOjEwOjAwIiwiZW5kIjoiMjAyNi0wOS0xOCAwMDozMDowMCIsInNlY29uZHMiOjEyMDAsInBhcnRpYWwiOmZhbHNlfV19LHsiaWQiOiJTTTIwMjYwOTE2MDIyIiwidWlkIjoiMTAwMDAxIiwic3RhcnQiOiIyMDI2LTA5LTE2IDIzOjEwOjAwIiwiZW5kIjoiMjAyNi0wOS0xNyAwNzoxMDowMCIsImludGVycnVwdGVkIjpmYWxzZSwiYXVkaW9Db2xsZWN0ZWQiOnRydWUsInVwZGF0ZWRBdCI6IjIwMjYtMDktMTcgMDc6MTM6MDAiLCJpbnRlcnJ1cHRpb25SZWFzb24iOiLmnKrorrDlvZXlvILluLjkuK3mlq0iLCJhdWRpb3MiOlt7ImlkIjoiUEwyMDI2MDkxNjAwNDgiLCJhdWRpb0lkIjoiQVUwMDEiLCJuYW1lIjoi552h5YmN5pS+5p2+5byV5a+8Iiwic3RhcnQiOiIyMDI2LTA5LTE2IDIzOjEwOjAwIiwiZW5kIjoiMjAyNi0wOS0xNiAyMzoyNTowMCIsInNlY29uZHMiOjkwMCwicGFydGlhbCI6ZmFsc2V9LHsiaWQiOiJQTDIwMjYwOTE2MDA0OSIsImF1ZGlvSWQiOiJBVTAwMiIsIm5hbWUiOiLpm6jlpJznmb3lmarpn7MiLCJzdGFydCI6IjIwMjYtMDktMTYgMjM6MjU6MDAiLCJlbmQiOiIyMDI2LTA5LTE2IDIzOjU1OjAwIiwic2Vjb25kcyI6MTU2MCwicGFydGlhbCI6ZmFsc2V9XX0seyJpZCI6IlNNMjAyNjA5MTUwMjMiLCJ1aWQiOiIxMDAwMDEiLCJzdGFydCI6IjIwMjYtMDktMTUgMjM6MTA6MDAiLCJlbmQiOiIyMDI2LTA5LTE2IDA3OjE1OjAwIiwiaW50ZXJydXB0ZWQiOmZhbHNlLCJhdWRpb0NvbGxlY3RlZCI6dHJ1ZSwidXBkYXRlZEF0IjoiMjAyNi0wOS0xNiAwNzoxODowMCIsImludGVycnVwdGlvblJlYXNvbiI6IuacquiusOW9leW8guW4uOS4reaWrSIsImF1ZGlvcyI6W3siaWQiOiJQTDIwMjYwOTE1MDA1MCIsImF1ZGlvSWQiOiJBVTAwMSIsIm5hbWUiOiLnnaHliY3mlL7mnb7lvJXlr7wiLCJzdGFydCI6IjIwMjYtMDktMTUgMjM6MTA6MDAiLCJlbmQiOiIyMDI2LTA5LTE1IDIzOjI1OjAwIiwic2Vjb25kcyI6OTAwLCJwYXJ0aWFsIjpmYWxzZX0seyJpZCI6IlBMMjAyNjA5MTUwMDUxIiwiYXVkaW9JZCI6IkFVMDAyIiwibmFtZSI6IumbqOWknOeZveWZqumfsyIsInN0YXJ0IjoiMjAyNi0wOS0xNSAyMzoyNTowMCIsImVuZCI6IjIwMjYtMDktMTUgMjM6NTU6MDAiLCJzZWNvbmRzIjoxODAwLCJwYXJ0aWFsIjpmYWxzZX1dfSx7ImlkIjoiU00yMDI2MDkxNDAyNCIsInVpZCI6IjEwMDAwMSIsInN0YXJ0IjoiMjAyNi0wOS0xNCAyMzoxMDowMCIsImVuZCI6IjIwMjYtMDktMTUgMDc6MjA6MDAiLCJpbnRlcnJ1cHRlZCI6ZmFsc2UsImF1ZGlvQ29sbGVjdGVkIjp0cnVlLCJ1cGRhdGVkQXQiOiIyMDI2LTA5LTE1IDA3OjIzOjAwIiwiaW50ZXJydXB0aW9uUmVhc29uIjoi5pyq6K6w5b2V5byC5bi45Lit5patIiwiYXVkaW9zIjpbeyJpZCI6IlBMMjAyNjA5MTQwMDUyIiwiYXVkaW9JZCI6IkFVMDAxIiwibmFtZSI6IuedoeWJjeaUvuadvuW8leWvvCIsInN0YXJ0IjoiMjAyNi0wOS0xNCAyMzoxMDowMCIsImVuZCI6IjIwMjYtMDktMTQgMjM6MjU6MDAiLCJzZWNvbmRzIjo5MDAsInBhcnRpYWwiOmZhbHNlfSx7ImlkIjoiUEwyMDI2MDkxNDAwNTMiLCJhdWRpb0lkIjoiQVUwMDIiLCJuYW1lIjoi6Zuo5aSc55m95Zmq6Z+zIiwic3RhcnQiOiIyMDI2LTA5LTE0IDIzOjI1OjAwIiwiZW5kIjoiMjAyNi0wOS0xNCAyMzo1NTowMCIsInNlY29uZHMiOjE4MDAsInBhcnRpYWwiOmZhbHNlfV19LHsiaWQiOiJTTTIwMjYwOTEzMDI1IiwidWlkIjoiMTAwMDAxIiwic3RhcnQiOiIyMDI2LTA5LTEzIDIzOjEwOjAwIiwiZW5kIjoiMjAyNi0wOS0xNCAwNzoxMDowMCIsImludGVycnVwdGVkIjpmYWxzZSwiYXVkaW9Db2xsZWN0ZWQiOnRydWUsInVwZGF0ZWRBdCI6IjIwMjYtMDktMTQgMDc6MTM6MDAiLCJpbnRlcnJ1cHRpb25SZWFzb24iOiLmnKrorrDlvZXlvILluLjkuK3mlq0iLCJhdWRpb3MiOlt7ImlkIjoiUEwyMDI2MDkxMzAwNTQiLCJhdWRpb0lkIjoiQVUwMDEiLCJuYW1lIjoi552h5YmN5pS+5p2+5byV5a+8Iiwic3RhcnQiOiIyMDI2LTA5LTEzIDIzOjEwOjAwIiwiZW5kIjoiMjAyNi0wOS0xMyAyMzoyNTowMCIsInNlY29uZHMiOjkwMCwicGFydGlhbCI6ZmFsc2V9LHsiaWQiOiJQTDIwMjYwOTEzMDA1NSIsImF1ZGlvSWQiOiJBVTAwMiIsIm5hbWUiOiLpm6jlpJznmb3lmarpn7MiLCJzdGFydCI6IjIwMjYtMDktMTMgMjM6MjU6MDAiLCJlbmQiOiIyMDI2LTA5LTEzIDIzOjU1OjAwIiwic2Vjb25kcyI6MTgwMCwicGFydGlhbCI6ZmFsc2V9XX0seyJpZCI6IlNNMjAyNjA5MTIwMjYiLCJ1aWQiOiIxMDAwMDEiLCJzdGFydCI6IjIwMjYtMDktMTIgMjM6MTA6MDAiLCJlbmQiOiIyMDI2LTA5LTEzIDA3OjE1OjAwIiwiaW50ZXJydXB0ZWQiOmZhbHNlLCJhdWRpb0NvbGxlY3RlZCI6dHJ1ZSwidXBkYXRlZEF0IjoiMjAyNi0wOS0xMyAwNzoxODowMCIsImludGVycnVwdGlvblJlYXNvbiI6IuacquiusOW9leW8guW4uOS4reaWrSIsImF1ZGlvcyI6W3siaWQiOiJQTDIwMjYwOTEyMDA1NiIsImF1ZGlvSWQiOiJBVTAwMSIsIm5hbWUiOiLnnaHliY3mlL7mnb7lvJXlr7wiLCJzdGFydCI6IjIwMjYtMDktMTIgMjM6MTA6MDAiLCJlbmQiOiIyMDI2LTA5LTEyIDIzOjI1OjAwIiwic2Vjb25kcyI6OTAwLCJwYXJ0aWFsIjpmYWxzZX0seyJpZCI6IlBMMjAyNjA5MTIwMDU3IiwiYXVkaW9JZCI6IkFVMDAyIiwibmFtZSI6IumbqOWknOeZveWZqumfsyIsInN0YXJ0IjoiMjAyNi0wOS0xMiAyMzoyNTowMCIsImVuZCI6IjIwMjYtMDktMTIgMjM6NTU6MDAiLCJzZWNvbmRzIjoxNTYwLCJwYXJ0aWFsIjpmYWxzZX0seyJpZCI6IlBMMjAyNjA5MTMwMDU4IiwiYXVkaW9JZCI6IkFVMDAzIiwibmFtZSI6Iua3seael+i9u+mjjiIsInN0YXJ0IjoiMjAyNi0wOS0xMyAwMDoxMDowMCIsImVuZCI6IjIwMjYtMDktMTMgMDA6MzA6MDAiLCJzZWNvbmRzIjoxMjAwLCJwYXJ0aWFsIjpmYWxzZX1dfV19LHsidWlkIjoiMTAwMDAyIiwibGFiZWwiOiLlvILluLjkuK3mlq0iLCJub3RlIjoi6Jma5p6E6LSm5Y+377yaNuadoeW3suehruiupOW8guW4uOS4reaWreiusOW9le+8jOWFtuS4rTTmnaHlhbfmnInlj6/pnaDlgZzmraLml7bpl7TjgIEy5p2h55yf5a6e5YGc5q2i5pe26Ze05pyq55+l77yb5pyq55+l5bC+5q615LiN57yW6YCg5pe26Ze077yMcGFydGlhbD10cnVl6KGo56S65LuF5pyJ5bey6YeH6ZuG6YOo5YiG5pe26ZW/44CCIiwicmVjb3JkcyI6W3siaWQiOiJTTTIwMjYxMDA3MDI3IiwidWlkIjoiMTAwMDAyIiwic3RhcnQiOiIyMDI2LTEwLTA3IDIzOjA1OjAwIiwiZW5kIjpudWxsLCJpbnRlcnJ1cHRlZCI6dHJ1ZSwiYXVkaW9Db2xsZWN0ZWQiOnRydWUsInVwZGF0ZWRBdCI6IjIwMjYtMTAtMDggMDc6NDU6MDAiLCJpbnRlcnJ1cHRpb25SZWFzb24iOiLlrqLmiLfnq6/mgaLlpI3moKHpqozlt7Lnoa7orqTkuIrkuIDmnaHnm5HmtYvlm6BBUFDov5vnqIvlvILluLjnu4jmraLogIzlgZzmraLvvIznnJ/lrp7lgZzmraLml7bpl7TmnKrph4fpm4bvvJvpn7PpopHlsL7mrrXmnKrph4fpm4blrozmlbTnu5PmnZ/ml7bpl7TvvIzmiYDnpLrml7bplb/ku4XkuLrlt7Lph4fpm4bpg6jliIbjgIIiLCJhdWRpb3MiOlt7ImlkIjoiUEwyMDI2MTAwNzAwNTkiLCJhdWRpb0lkIjoiQVUwMDEiLCJuYW1lIjoi552h5YmN5pS+5p2+5byV5a+8Iiwic3RhcnQiOiIyMDI2LTEwLTA3IDIzOjA1OjAwIiwiZW5kIjoiMjAyNi0xMC0wNyAyMzoyMDowMCIsInNlY29uZHMiOjkwMCwicGFydGlhbCI6ZmFsc2V9LHsiaWQiOiJQTDIwMjYxMDA3MDA2MCIsImF1ZGlvSWQiOiJBVTAwMiIsIm5hbWUiOiLpm6jlpJznmb3lmarpn7MiLCJzdGFydCI6IjIwMjYtMTAtMDcgMjM6MjA6MDAiLCJlbmQiOm51bGwsInNlY29uZHMiOjQ4MCwicGFydGlhbCI6dHJ1ZX1dfSx7ImlkIjoiU00yMDI2MTAwNjAyOCIsInVpZCI6IjEwMDAwMiIsInN0YXJ0IjoiMjAyNi0xMC0wNiAyMzowNTowMCIsImVuZCI6IjIwMjYtMTAtMDcgMDM6MjU6MDAiLCJpbnRlcnJ1cHRlZCI6dHJ1ZSwiYXVkaW9Db2xsZWN0ZWQiOnRydWUsInVwZGF0ZWRBdCI6IjIwMjYtMTAtMDcgMDM6Mjk6MDAiLCJpbnRlcnJ1cHRpb25SZWFzb24iOiLnm5HmtYvmnI3liqHlt7Lnoa7orqTooqvlvLrliLblgZzmraLvvIzlrp7pmYXlgZzmraLml7bpl7Tlt7Lph4fpm4bjgIIiLCJhdWRpb3MiOlt7ImlkIjoiUEwyMDI2MTAwNjAwNjEiLCJhdWRpb0lkIjoiQVUwMDEiLCJuYW1lIjoi552h5YmN5pS+5p2+5byV5a+8Iiwic3RhcnQiOiIyMDI2LTEwLTA2IDIzOjA1OjAwIiwiZW5kIjoiMjAyNi0xMC0wNiAyMzoyMDowMCIsInNlY29uZHMiOjkwMCwicGFydGlhbCI6ZmFsc2V9LHsiaWQiOiJQTDIwMjYxMDA2MDA2MiIsImF1ZGlvSWQiOiJBVTAwNCIsIm5hbWUiOiLmtbfovrnlpJzmva4iLCJzdGFydCI6IjIwMjYtMTAtMDYgMjM6MjA6MDAiLCJlbmQiOiIyMDI2LTEwLTA2IDIzOjUwOjAwIiwic2Vjb25kcyI6MTY4MCwicGFydGlhbCI6ZmFsc2V9XX0seyJpZCI6IlNNMjAyNjEwMDUwMjkiLCJ1aWQiOiIxMDAwMDIiLCJzdGFydCI6IjIwMjYtMTAtMDUgMjM6MDU6MDAiLCJlbmQiOiIyMDI2LTEwLTA2IDAxOjQwOjAwIiwiaW50ZXJydXB0ZWQiOnRydWUsImF1ZGlvQ29sbGVjdGVkIjp0cnVlLCJ1cGRhdGVkQXQiOiIyMDI2LTEwLTA2IDAxOjQ0OjAwIiwiaW50ZXJydXB0aW9uUmVhc29uIjoi5a6i5oi356uv5bSp5rqD5pel5b+X5bey56Gu6K6k55uR5rWL5pyN5Yqh5YGc5q2i77yM5a6e6ZmF5YGc5q2i5pe26Ze05bey6YeH6ZuG44CCIiwiYXVkaW9zIjpbeyJpZCI6IlBMMjAyNjEwMDUwMDYzIiwiYXVkaW9JZCI6IkFVMDAxIiwibmFtZSI6IuedoeWJjeaUvuadvuW8leWvvCIsInN0YXJ0IjoiMjAyNi0xMC0wNSAyMzowNTowMCIsImVuZCI6IjIwMjYtMTAtMDUgMjM6MjA6MDAiLCJzZWNvbmRzIjo5MDAsInBhcnRpYWwiOmZhbHNlfSx7ImlkIjoiUEwyMDI2MTAwNTAwNjQiLCJhdWRpb0lkIjoiQVUwMDQiLCJuYW1lIjoi5rW36L655aSc5r2uIiwic3RhcnQiOiIyMDI2LTEwLTA1IDIzOjIwOjAwIiwiZW5kIjoiMjAyNi0xMC0wNSAyMzo1MDowMCIsInNlY29uZHMiOjE2ODAsInBhcnRpYWwiOmZhbHNlfV19LHsiaWQiOiJTTTIwMjYxMDA0MDMwIiwidWlkIjoiMTAwMDAyIiwic3RhcnQiOiIyMDI2LTEwLTA0IDIzOjA1OjAwIiwiZW5kIjpudWxsLCJpbnRlcnJ1cHRlZCI6dHJ1ZSwiYXVkaW9Db2xsZWN0ZWQiOnRydWUsInVwZGF0ZWRBdCI6IjIwMjYtMTAtMDUgMDc6NDU6MDAiLCJpbnRlcnJ1cHRpb25SZWFzb24iOiLlrqLmiLfnq6/mgaLlpI3moKHpqozlt7Lnoa7orqTkuIrkuIDmnaHnm5HmtYvlm6BBUFDov5vnqIvlvILluLjnu4jmraLogIzlgZzmraLvvIznnJ/lrp7lgZzmraLml7bpl7TmnKrph4fpm4bvvJvpn7PpopHlsL7mrrXmnKrph4fpm4blrozmlbTnu5PmnZ/ml7bpl7TvvIzmiYDnpLrml7bplb/ku4XkuLrlt7Lph4fpm4bpg6jliIbjgIIiLCJhdWRpb3MiOlt7ImlkIjoiUEwyMDI2MTAwNDAwNjUiLCJhdWRpb0lkIjoiQVUwMDEiLCJuYW1lIjoi552h5YmN5pS+5p2+5byV5a+8Iiwic3RhcnQiOiIyMDI2LTEwLTA0IDIzOjA1OjAwIiwiZW5kIjoiMjAyNi0xMC0wNCAyMzoyMDowMCIsInNlY29uZHMiOjkwMCwicGFydGlhbCI6ZmFsc2V9LHsiaWQiOiJQTDIwMjYxMDA0MDA2NiIsImF1ZGlvSWQiOiJBVTAwMiIsIm5hbWUiOiLpm6jlpJznmb3lmarpn7MiLCJzdGFydCI6IjIwMjYtMTAtMDQgMjM6MjA6MDAiLCJlbmQiOm51bGwsInNlY29uZHMiOjY2MCwicGFydGlhbCI6dHJ1ZX1dfSx7ImlkIjoiU00yMDI2MTAwMzAzMSIsInVpZCI6IjEwMDAwMiIsInN0YXJ0IjoiMjAyNi0xMC0wMyAyMzowNTowMCIsImVuZCI6IjIwMjYtMTAtMDQgMDI6MTU6MDAiLCJpbnRlcnJ1cHRlZCI6dHJ1ZSwiYXVkaW9Db2xsZWN0ZWQiOnRydWUsInVwZGF0ZWRBdCI6IjIwMjYtMTAtMDQgMDI6MTk6MDAiLCJpbnRlcnJ1cHRpb25SZWFzb24iOiLorr7lpIfph43lkK/orrDlvZXlj4rnm5HmtYvml6Xlv5flt7Lnoa7orqTmnKzmrKHnm5HmtYvlvILluLjlgZzmraLvvIzlrp7pmYXlgZzmraLml7bpl7Tlt7Lph4fpm4bjgIIiLCJhdWRpb3MiOlt7ImlkIjoiUEwyMDI2MTAwMzAwNjciLCJhdWRpb0lkIjoiQVUwMDEiLCJuYW1lIjoi552h5YmN5pS+5p2+5byV5a+8Iiwic3RhcnQiOiIyMDI2LTEwLTAzIDIzOjA1OjAwIiwiZW5kIjoiMjAyNi0xMC0wMyAyMzoyMDowMCIsInNlY29uZHMiOjkwMCwicGFydGlhbCI6ZmFsc2V9LHsiaWQiOiJQTDIwMjYxMDAzMDA2OCIsImF1ZGlvSWQiOiJBVTAwNCIsIm5hbWUiOiLmtbfovrnlpJzmva4iLCJzdGFydCI6IjIwMjYtMTAtMDMgMjM6MjA6MDAiLCJlbmQiOiIyMDI2LTEwLTAzIDIzOjUwOjAwIiwic2Vjb25kcyI6MTY4MCwicGFydGlhbCI6ZmFsc2V9XX0seyJpZCI6IlNNMjAyNjEwMDIwMzIiLCJ1aWQiOiIxMDAwMDIiLCJzdGFydCI6IjIwMjYtMTAtMDIgMjM6MDU6MDAiLCJlbmQiOiIyMDI2LTEwLTAzIDA1OjA1OjAwIiwiaW50ZXJydXB0ZWQiOnRydWUsImF1ZGlvQ29sbGVjdGVkIjp0cnVlLCJ1cGRhdGVkQXQiOiIyMDI2LTEwLTAzIDA1OjA5OjAwIiwiaW50ZXJydXB0aW9uUmVhc29uIjoi57O757uf6L+b56iL57uI5q2i6K6w5b2V5bey56Gu6K6k55uR5rWL5pyN5Yqh6KKr5Zue5pS25bm25YGc5q2i77yM5a6e6ZmF5YGc5q2i5pe26Ze05bey6YeH6ZuG44CCIiwiYXVkaW9zIjpbeyJpZCI6IlBMMjAyNjEwMDIwMDY5IiwiYXVkaW9JZCI6IkFVMDAxIiwibmFtZSI6IuedoeWJjeaUvuadvuW8leWvvCIsInN0YXJ0IjoiMjAyNi0xMC0wMiAyMzowNTowMCIsImVuZCI6IjIwMjYtMTAtMDIgMjM6MjA6MDAiLCJzZWNvbmRzIjo5MDAsInBhcnRpYWwiOmZhbHNlfSx7ImlkIjoiUEwyMDI2MTAwMjAwNzAiLCJhdWRpb0lkIjoiQVUwMDQiLCJuYW1lIjoi5rW36L655aSc5r2uIiwic3RhcnQiOiIyMDI2LTEwLTAyIDIzOjIwOjAwIiwiZW5kIjoiMjAyNi0xMC0wMiAyMzo1MDowMCIsInNlY29uZHMiOjE2ODAsInBhcnRpYWwiOmZhbHNlfV19XX0seyJ1aWQiOiIxMDAwMDMiLCJsYWJlbCI6IuaXoOmfs+mikSIsIm5vdGUiOiLomZrmnoTotKblj7fvvJo25p2h5q2j5bi455uR5rWL6K6w5b2V77ybM+adoWF1ZGlvQ29sbGVjdGVkPXRydWXkuJTpn7PpopHmlbDnu4TkuLrnqbrvvIzooajnpLrlt7Lnoa7orqTmnKrmkq3mlL7vvJsz5p2hYXVkaW9Db2xsZWN0ZWQ9ZmFsc2XkuJTmlbDnu4TkuLrnqbrvvIzooajnpLrpn7PpopHmlbDmja7mnKrph4fpm4bvvIzkuI3og73op4bkvZzmnKrmkq3mlL7jgIIiLCJyZWNvcmRzIjpbeyJpZCI6IlNNMjAyNjEwMDcwMzMiLCJ1aWQiOiIxMDAwMDMiLCJzdGFydCI6IjIwMjYtMTAtMDcgMjI6NTU6MDAiLCJlbmQiOiIyMDI2LTEwLTA4IDA2OjQ1OjAwIiwiaW50ZXJydXB0ZWQiOmZhbHNlLCJhdWRpb0NvbGxlY3RlZCI6dHJ1ZSwidXBkYXRlZEF0IjoiMjAyNi0xMC0wOCAwNjo0ODowMCIsImludGVycnVwdGlvblJlYXNvbiI6IuacquiusOW9leW8guW4uOS4reaWrSIsImF1ZGlvcyI6W119LHsiaWQiOiJTTTIwMjYxMDA2MDM0IiwidWlkIjoiMTAwMDAzIiwic3RhcnQiOiIyMDI2LTEwLTA2IDIyOjU1OjAwIiwiZW5kIjoiMjAyNi0xMC0wNyAwNjo0NTowMCIsImludGVycnVwdGVkIjpmYWxzZSwiYXVkaW9Db2xsZWN0ZWQiOmZhbHNlLCJ1cGRhdGVkQXQiOiIyMDI2LTEwLTA3IDA2OjQ4OjAwIiwiaW50ZXJydXB0aW9uUmVhc29uIjoi5pyq6K6w5b2V5byC5bi45Lit5patIiwiYXVkaW9zIjpbXX0seyJpZCI6IlNNMjAyNjEwMDUwMzUiLCJ1aWQiOiIxMDAwMDMiLCJzdGFydCI6IjIwMjYtMTAtMDUgMjI6NTU6MDAiLCJlbmQiOiIyMDI2LTEwLTA2IDA2OjQ1OjAwIiwiaW50ZXJydXB0ZWQiOmZhbHNlLCJhdWRpb0NvbGxlY3RlZCI6dHJ1ZSwidXBkYXRlZEF0IjoiMjAyNi0xMC0wNiAwNjo0ODowMCIsImludGVycnVwdGlvblJlYXNvbiI6IuacquiusOW9leW8guW4uOS4reaWrSIsImF1ZGlvcyI6W119LHsiaWQiOiJTTTIwMjYxMDA0MDM2IiwidWlkIjoiMTAwMDAzIiwic3RhcnQiOiIyMDI2LTEwLTA0IDIyOjU1OjAwIiwiZW5kIjoiMjAyNi0xMC0wNSAwNjo0NTowMCIsImludGVycnVwdGVkIjpmYWxzZSwiYXVkaW9Db2xsZWN0ZWQiOmZhbHNlLCJ1cGRhdGVkQXQiOiIyMDI2LTEwLTA1IDA2OjQ4OjAwIiwiaW50ZXJydXB0aW9uUmVhc29uIjoi5pyq6K6w5b2V5byC5bi45Lit5patIiwiYXVkaW9zIjpbXX0seyJpZCI6IlNNMjAyNjEwMDMwMzciLCJ1aWQiOiIxMDAwMDMiLCJzdGFydCI6IjIwMjYtMTAtMDMgMjI6NTU6MDAiLCJlbmQiOiIyMDI2LTEwLTA0IDA2OjQ1OjAwIiwiaW50ZXJydXB0ZWQiOmZhbHNlLCJhdWRpb0NvbGxlY3RlZCI6dHJ1ZSwidXBkYXRlZEF0IjoiMjAyNi0xMC0wNCAwNjo0ODowMCIsImludGVycnVwdGlvblJlYXNvbiI6IuacquiusOW9leW8guW4uOS4reaWrSIsImF1ZGlvcyI6W119LHsiaWQiOiJTTTIwMjYxMDAyMDM4IiwidWlkIjoiMTAwMDAzIiwic3RhcnQiOiIyMDI2LTEwLTAyIDIyOjU1OjAwIiwiZW5kIjoiMjAyNi0xMC0wMyAwNjo0NTowMCIsImludGVycnVwdGVkIjpmYWxzZSwiYXVkaW9Db2xsZWN0ZWQiOmZhbHNlLCJ1cGRhdGVkQXQiOiIyMDI2LTEwLTAzIDA2OjQ4OjAwIiwiaW50ZXJydXB0aW9uUmVhc29uIjoi5pyq6K6w5b2V5byC5bi45Lit5patIiwiYXVkaW9zIjpbXX1dfSx7InVpZCI6IjEwMDAwNCIsImxhYmVsIjoi5aSa5qyh55uR5rWLIiwibm90ZSI6IuiZmuaehOi0puWPt++8mjjmnaHmraPluLjnm5HmtYvorrDlvZXvvJsxMOaciDfml6XmnInlh4zmmajjgIHljYjlkI7lj4rlpJzpl7TkuInmrKHnm5HmtYvvvIzljIXlkKswMDowMOW8gOWni+i+ueeVjOOAgei3qOWkqe+8jOS7peWPiuWQjOS4gOmfs+mikeS4pOasoeeLrOeri+aSreaUvuWIhuWIq+aIkOihjOOAgiIsInJlY29yZHMiOlt7ImlkIjoiU00yMDI2MTAwNzAzOSIsInVpZCI6IjEwMDAwNCIsInN0YXJ0IjoiMjAyNi0xMC0wNyAyMzoyMDowMCIsImVuZCI6IjIwMjYtMTAtMDggMDc6MDU6MDAiLCJpbnRlcnJ1cHRlZCI6ZmFsc2UsImF1ZGlvQ29sbGVjdGVkIjp0cnVlLCJ1cGRhdGVkQXQiOiIyMDI2LTEwLTA4IDA3OjA4OjAwIiwiaW50ZXJydXB0aW9uUmVhc29uIjoi5pyq6K6w5b2V5byC5bi45Lit5patIiwiYXVkaW9zIjpbeyJpZCI6IlBMMjAyNjEwMDcwMDcxIiwiYXVkaW9JZCI6IkFVMDAxIiwibmFtZSI6IuedoeWJjeaUvuadvuW8leWvvCIsInN0YXJ0IjoiMjAyNi0xMC0wNyAyMzoyMDowMCIsImVuZCI6IjIwMjYtMTAtMDcgMjM6MzU6MDAiLCJzZWNvbmRzIjo5MDAsInBhcnRpYWwiOmZhbHNlfSx7ImlkIjoiUEwyMDI2MTAwNzAwNzIiLCJhdWRpb0lkIjoiQVUwMDIiLCJuYW1lIjoi6Zuo5aSc55m95Zmq6Z+zIiwic3RhcnQiOiIyMDI2LTEwLTA3IDIzOjM1OjAwIiwiZW5kIjoiMjAyNi0xMC0wOCAwMDowNTowMCIsInNlY29uZHMiOjE1MDAsInBhcnRpYWwiOmZhbHNlfSx7ImlkIjoiUEwyMDI2MTAwODAwNzMiLCJhdWRpb0lkIjoiQVUwMDIiLCJuYW1lIjoi6Zuo5aSc55m95Zmq6Z+zIiwic3RhcnQiOiIyMDI2LTEwLTA4IDAwOjIwOjAwIiwiZW5kIjoiMjAyNi0xMC0wOCAwMDo0NTowMCIsInNlY29uZHMiOjE1MDAsInBhcnRpYWwiOmZhbHNlfV19LHsiaWQiOiJTTTIwMjYxMDA3MDQwIiwidWlkIjoiMTAwMDA0Iiwic3RhcnQiOiIyMDI2LTEwLTA3IDE0OjEwOjAwIiwiZW5kIjoiMjAyNi0xMC0wNyAxNDo0NTowMCIsImludGVycnVwdGVkIjpmYWxzZSwiYXVkaW9Db2xsZWN0ZWQiOnRydWUsInVwZGF0ZWRBdCI6IjIwMjYtMTAtMDcgMTQ6NDg6MDAiLCJpbnRlcnJ1cHRpb25SZWFzb24iOiLmnKrorrDlvZXlvILluLjkuK3mlq0iLCJhdWRpb3MiOlt7ImlkIjoiUEwyMDI2MTAwNzAwNzQiLCJhdWRpb0lkIjoiQVUwMDUiLCJuYW1lIjoi5Y2I5ZCO6L2755ygIiwic3RhcnQiOiIyMDI2LTEwLTA3IDE0OjEwOjAwIiwiZW5kIjoiMjAyNi0xMC0wNyAxNDoyMDowMCIsInNlY29uZHMiOjYwMCwicGFydGlhbCI6ZmFsc2V9XX0seyJpZCI6IlNNMjAyNjEwMDcwNDEiLCJ1aWQiOiIxMDAwMDQiLCJzdGFydCI6IjIwMjYtMTAtMDcgMDA6MDA6MDAiLCJlbmQiOiIyMDI2LTEwLTA3IDA3OjAwOjAwIiwiaW50ZXJydXB0ZWQiOmZhbHNlLCJhdWRpb0NvbGxlY3RlZCI6dHJ1ZSwidXBkYXRlZEF0IjoiMjAyNi0xMC0wNyAwNzowMzowMCIsImludGVycnVwdGlvblJlYXNvbiI6IuacquiusOW9leW8guW4uOS4reaWrSIsImF1ZGlvcyI6W3siaWQiOiJQTDIwMjYxMDA3MDA3NSIsImF1ZGlvSWQiOiJBVTAwMSIsIm5hbWUiOiLnnaHliY3mlL7mnb7lvJXlr7wiLCJzdGFydCI6IjIwMjYtMTAtMDcgMDA6MDA6MDAiLCJlbmQiOiIyMDI2LTEwLTA3IDAwOjEyOjAwIiwic2Vjb25kcyI6NzIwLCJwYXJ0aWFsIjpmYWxzZX1dfSx7ImlkIjoiU00yMDI2MTAwNjA0MiIsInVpZCI6IjEwMDAwNCIsInN0YXJ0IjoiMjAyNi0xMC0wNiAxMzoxNTowMCIsImVuZCI6IjIwMjYtMTAtMDYgMTQ6MDA6MDAiLCJpbnRlcnJ1cHRlZCI6ZmFsc2UsImF1ZGlvQ29sbGVjdGVkIjp0cnVlLCJ1cGRhdGVkQXQiOiIyMDI2LTEwLTA2IDE0OjAzOjAwIiwiaW50ZXJydXB0aW9uUmVhc29uIjoi5pyq6K6w5b2V5byC5bi45Lit5patIiwiYXVkaW9zIjpbeyJpZCI6IlBMMjAyNjEwMDYwMDc2IiwiYXVkaW9JZCI6IkFVMDA1IiwibmFtZSI6IuWNiOWQjui9u+ecoCIsInN0YXJ0IjoiMjAyNi0xMC0wNiAxMzoxNTowMCIsImVuZCI6IjIwMjYtMTAtMDYgMTM6MzU6MDAiLCJzZWNvbmRzIjoxMDUwLCJwYXJ0aWFsIjpmYWxzZX1dfSx7ImlkIjoiU00yMDI2MTAwNTA0MyIsInVpZCI6IjEwMDAwNCIsInN0YXJ0IjoiMjAyNi0xMC0wNSAyMzo0MDowMCIsImVuZCI6IjIwMjYtMTAtMDYgMDY6NDA6MDAiLCJpbnRlcnJ1cHRlZCI6ZmFsc2UsImF1ZGlvQ29sbGVjdGVkIjp0cnVlLCJ1cGRhdGVkQXQiOiIyMDI2LTEwLTA2IDA2OjQzOjAwIiwiaW50ZXJydXB0aW9uUmVhc29uIjoi5pyq6K6w5b2V5byC5bi45Lit5patIiwiYXVkaW9zIjpbeyJpZCI6IlBMMjAyNjEwMDUwMDc3IiwiYXVkaW9JZCI6IkFVMDAzIiwibmFtZSI6Iua3seael+i9u+mjjiIsInN0YXJ0IjoiMjAyNi0xMC0wNSAyMzo0MDowMCIsImVuZCI6IjIwMjYtMTAtMDYgMDA6MDU6MDAiLCJzZWNvbmRzIjoxNTAwLCJwYXJ0aWFsIjpmYWxzZX1dfSx7ImlkIjoiU00yMDI2MTAwNTA0NCIsInVpZCI6IjEwMDAwNCIsInN0YXJ0IjoiMjAyNi0xMC0wNSAxMjoyMDowMCIsImVuZCI6IjIwMjYtMTAtMDUgMTI6NTA6MDAiLCJpbnRlcnJ1cHRlZCI6ZmFsc2UsImF1ZGlvQ29sbGVjdGVkIjp0cnVlLCJ1cGRhdGVkQXQiOiIyMDI2LTEwLTA1IDEyOjUzOjAwIiwiaW50ZXJydXB0aW9uUmVhc29uIjoi5pyq6K6w5b2V5byC5bi45Lit5patIiwiYXVkaW9zIjpbXX0seyJpZCI6IlNNMjAyNjEwMDQwNDUiLCJ1aWQiOiIxMDAwMDQiLCJzdGFydCI6IjIwMjYtMTAtMDQgMjM6NTA6MDAiLCJlbmQiOiIyMDI2LTEwLTA1IDA2OjQwOjAwIiwiaW50ZXJydXB0ZWQiOmZhbHNlLCJhdWRpb0NvbGxlY3RlZCI6dHJ1ZSwidXBkYXRlZEF0IjoiMjAyNi0xMC0wNSAwNjo0MzowMCIsImludGVycnVwdGlvblJlYXNvbiI6IuacquiusOW9leW8guW4uOS4reaWrSIsImF1ZGlvcyI6W3siaWQiOiJQTDIwMjYxMDA0MDA3OCIsImF1ZGlvSWQiOiJBVTAwNCIsIm5hbWUiOiLmtbfovrnlpJzmva4iLCJzdGFydCI6IjIwMjYtMTAtMDQgMjM6NTA6MDAiLCJlbmQiOiIyMDI2LTEwLTA1IDAwOjIwOjAwIiwic2Vjb25kcyI6MTgwMCwicGFydGlhbCI6ZmFsc2V9XX0seyJpZCI6IlNNMjAyNjEwMDMwNDYiLCJ1aWQiOiIxMDAwMDQiLCJzdGFydCI6IjIwMjYtMTAtMDMgMTU6MDA6MDAiLCJlbmQiOiIyMDI2LTEwLTAzIDE1OjQwOjAwIiwiaW50ZXJydXB0ZWQiOmZhbHNlLCJhdWRpb0NvbGxlY3RlZCI6dHJ1ZSwidXBkYXRlZEF0IjoiMjAyNi0xMC0wMyAxNTo0MzowMCIsImludGVycnVwdGlvblJlYXNvbiI6IuacquiusOW9leW8guW4uOS4reaWrSIsImF1ZGlvcyI6W3siaWQiOiJQTDIwMjYxMDAzMDA3OSIsImF1ZGlvSWQiOiJBVTAwNSIsIm5hbWUiOiLljYjlkI7ovbvnnKAiLCJzdGFydCI6IjIwMjYtMTAtMDMgMTU6MDA6MDAiLCJlbmQiOiIyMDI2LTEwLTAzIDE1OjE1OjAwIiwic2Vjb25kcyI6OTAwLCJwYXJ0aWFsIjpmYWxzZX1dfV19XX08L3NjcmlwdD4KICA8c2NyaXB0PgogICgoKSA9PiB7CiAgICAndXNlIHN0cmljdCc7CiAgICBjb25zdCBmaXh0dXJlID0gSlNPTi5wYXJzZShkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9ja0RhdGEnKS50ZXh0Q29udGVudCk7CiAgICBjb25zdCBhY2NvdW50cyA9IG5ldyBNYXAoZml4dHVyZS5hY2NvdW50cy5tYXAoYWNjb3VudCA9PiBbYWNjb3VudC51aWQsIGFjY291bnRdKSk7CiAgICBjb25zdCAkID0gaWQgPT4gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoaWQpOwogICAgY29uc3Qgc3RhdGUgPSB7Y3JpdGVyaWE6bnVsbCxyZWNvcmRzOltdLHBhZ2U6MSxwYWdlU2l6ZToyMCx2aWV3OidsaXN0JyxyZWNvcmQ6bnVsbCx3b3Jrc3BhY2VTY3JvbGw6MCx0YWJsZVNjcm9sbDowLHJlcXVlc3Q6MCxsb2FkaW5nOmZhbHNlLGtpbmQ6J2luaXRpYWwnfTsKICAgIGNvbnN0IGljb24gPSBuYW1lID0+ICc8c3ZnIGNsYXNzPSJpY29uIiBhcmlhLWhpZGRlbj0idHJ1ZSI+PHVzZSBocmVmPSIjaS0nK25hbWUrJyIvPjwvc3ZnPic7CiAgICBjb25zdCBlc2MgPSB0ZXh0ID0+IFN0cmluZyh0ZXh0ID8/ICcnKS5yZXBsYWNlKC9bJjw+IiddL2csIGNoYXIgPT4gKHsnJic6JyZhbXA7JywnPCc6JyZsdDsnLCc+JzonJmd0OycsJyInOicmcXVvdDsnLCInIjonJiMzOTsnfVtjaGFyXSkpOwogICAgY29uc3QgYmFkZ2UgPSB2YWx1ZSA9PiAnPHNwYW4gY2xhc3M9ImJhZGdlICcrKHZhbHVlPyd5ZXMnOidubycpKyciPicrKHZhbHVlPyfmmK8nOiflkKYnKSsnPC9zcGFuPic7CiAgICBjb25zdCBjb3B5ID0gdmFsdWUgPT4gJzxidXR0b24gdHlwZT0iYnV0dG9uIiBjbGFzcz0iY29weS1idXR0b24iIGRhdGEtY29weT0iJytlc2ModmFsdWUpKyciIHRpdGxlPSLlpI3liLYgJytlc2ModmFsdWUpKyciPjxzcGFuPicrZXNjKHZhbHVlKSsnPC9zcGFuPicraWNvbignY29weScpKyc8L2J1dHRvbj4nOwogICAgY29uc3QgZHVyYXRpb24gPSBzZWNvbmRzID0+IHtjb25zdCBuID0gTWF0aC5mbG9vcihzZWNvbmRzKTsgY29uc3QgaCA9IE1hdGguZmxvb3Iobi8zNjAwKTsgY29uc3QgbSA9IE1hdGguZmxvb3IoKG4lMzYwMCkvNjApOyBjb25zdCBzID0gbiU2MDsgcmV0dXJuIChoP2grJ+Wwj+aXtic6JycpKyhofHxtP20rJ+WIhic6JycpK1N0cmluZyhzKS5wYWRTdGFydChofHxtPzI6MSwnMCcpKyfnp5InO307CiAgICBjb25zdCByYW5nZVRleHQgPSBjID0+ICFjPy5zdGFydCA/ICflhajpg6jml7bpl7QnIDogYy5zdGFydCA9PT0gYy5lbmQgPyBjLnN0YXJ0IDogYy5zdGFydCsnIOiHsyAnK2MuZW5kOwogICAgZnVuY3Rpb24gZW1wdHlBcnQoKXtyZXR1cm4gJzxzdmcgY2xhc3M9ImVtcHR5LWFydCIgdmlld0JveD0iMCAwIDkwIDc4IiBmaWxsPSJub25lIiBhcmlhLWhpZGRlbj0idHJ1ZSI+PGVsbGlwc2UgY3g9IjQ1IiBjeT0iNzIiIHJ4PSIzMiIgcnk9IjQiIGZpbGw9IiNmMGY0ZjkiLz48cmVjdCB4PSIyMiIgeT0iMTAiIHdpZHRoPSI0MyIgaGVpZ2h0PSI1MyIgcng9IjQiIGZpbGw9IiNmNmY4ZmMiIHN0cm9rZT0iI2Q4ZTFlZCIvPjxwYXRoIGQ9Ik0zMSAyNGgyM00zMSAzMmgyM00zMSA0MGgxNSIgc3Ryb2tlPSIjY2NkOGU4IiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxjaXJjbGUgY3g9IjY0IiBjeT0iNDkiIHI9IjEzIiBmaWxsPSIjZWVmNGZjIiBzdHJva2U9IiNjNGQ0ZTkiLz48cGF0aCBkPSJtNzMgNTggOCA4IiBzdHJva2U9IiNiZGNkZTMiIHN0cm9rZS13aWR0aD0iNCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PHBhdGggZD0iTTY0IDQzdjZsNCAyIiBzdHJva2U9IiNiOWNhZTEiIHN0cm9rZS13aWR0aD0iMS43IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48L3N2Zz4nO30KICAgIGZ1bmN0aW9uIGVtcHR5KHRpdGxlLHN1YixkZXRhaWw9ZmFsc2Upe3JldHVybiAnPGRpdiBjbGFzcz0iZW1wdHktcGFuZWwgJysoZGV0YWlsPydkZXRhaWwtZW1wdHknOicnKSsnIj4nK2VtcHR5QXJ0KCkrJzxwIGNsYXNzPSJlbXB0eS10aXRsZSI+Jytlc2ModGl0bGUpKyc8L3A+PHAgY2xhc3M9ImVtcHR5LXN1YnRpdGxlIj4nK2VzYyhzdWIpKyc8L3A+PC9kaXY+Jzt9CiAgICBmdW5jdGlvbiBzaG93RXJyb3IobWVzc2FnZSl7JCgnZm9ybUVycm9yJykuaGlkZGVuPSFtZXNzYWdlOyQoJ2Zvcm1FcnJvcicpLnF1ZXJ5U2VsZWN0b3IoJ3NwYW4nKS50ZXh0Q29udGVudD1tZXNzYWdlO30KICAgIGZ1bmN0aW9uIHNldExvYWRpbmcodmFsdWUpe3N0YXRlLmxvYWRpbmc9dmFsdWU7JCgncXVlcnlCdXR0b24nKS5kaXNhYmxlZD12YWx1ZTskKCdxdWVyeUJ1dHRvbicpLmNsYXNzTGlzdC50b2dnbGUoJ2lzLWxvYWRpbmcnLHZhbHVlKTskKCdxdWVyeUJ1dHRvbicpLnF1ZXJ5U2VsZWN0b3IoJ3NwYW4nKS50ZXh0Q29udGVudD12YWx1ZT8n5p+l6K+i5LitJzon5p+l6K+iJzskKCdyZWNvcmRzQ2FyZCcpLnNldEF0dHJpYnV0ZSgnYXJpYS1idXN5JyxTdHJpbmcodmFsdWUpKTt9CiAgICBmdW5jdGlvbiB1cGRhdGVEZW1vKCl7ZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbCgnW2RhdGEtZGVtb10nKS5mb3JFYWNoKGJ1dHRvbiA9PiBidXR0b24uY2xhc3NMaXN0LnRvZ2dsZSgnc2VsZWN0ZWQnLGJ1dHRvbi5kYXRhc2V0LmRlbW89PT1zdGF0ZS5jcml0ZXJpYT8udWlkKSk7fQogICAgZnVuY3Rpb24gcmVuZGVyTGlzdCgpewogICAgICBjb25zdCBxdWVyaWVkPXN0YXRlLmNyaXRlcmlhIT09bnVsbDsgY29uc3QgY291bnQ9c3RhdGUucmVjb3Jkcy5sZW5ndGg7IGNvbnN0IHBhZ2VzPU1hdGgubWF4KDEsTWF0aC5jZWlsKGNvdW50L3N0YXRlLnBhZ2VTaXplKSk7IHN0YXRlLnBhZ2U9TWF0aC5taW4oTWF0aC5tYXgoMSxzdGF0ZS5wYWdlKSxwYWdlcyk7CiAgICAgICQoJ3Jlc3VsdENvbnRleHQnKS5pbm5lckhUTUw9cXVlcmllZD8nVUlEIDxiPicrZXNjKHN0YXRlLmNyaXRlcmlhLnVpZCkrJzwvYj48c3BhbiBjbGFzcz0iY29udGV4dC1kaXZpZGVyIj58PC9zcGFuPjxzcGFuPicrZXNjKHJhbmdlVGV4dChzdGF0ZS5jcml0ZXJpYSkpKyc8L3NwYW4+JzonJzsKICAgICAgJCgnbW9uaXRvclRhYmxlJykuaGlkZGVuPSFjb3VudDsKICAgICAgJCgnbW9uaXRvckVtcHR5JykuaGlkZGVuPSEhY291bnQ7CiAgICAgIGlmKCFjb3VudCl7Y29uc3QgbWVzc2FnZXM9c3RhdGUua2luZD09PSd1bmtub3duJz9bJ+acquaJvuWIsOivpeeUqOaItycsJ+ivt+ajgOafpei+k+WFpeeahOeUqOaIt1VJRCddOnF1ZXJpZWQ/WyfmiYDpgInmnaHku7bkuIvmmoLml6Dnm5HmtYvorrDlvZUnLCflj6/osIPmlbTnm5HmtYvml7bpl7TlkI7ph43mlrDmn6Xor6LvvIzmn6XkuI3liLDorrDlvZXkuI3ku6PooajmnKrkvb/nlKgnXTpbJ+afpeivoueUqOaIt+eahOedoeecoOebkea1i+iusOW9lScsJ+i+k+WFpVVJRO+8jOaIlueCueWHu+S4iuaWueaooeaLn+i0puWPt+afpeeci+aVsOaNriddOyQoJ21vbml0b3JFbXB0eScpLmlubmVySFRNTD1lbXB0eSguLi5tZXNzYWdlcyk7fQogICAgICAkKCdtb25pdG9yQm9keScpLmlubmVySFRNTD1zdGF0ZS5yZWNvcmRzLnNsaWNlKChzdGF0ZS5wYWdlLTEpKnN0YXRlLnBhZ2VTaXplLHN0YXRlLnBhZ2Uqc3RhdGUucGFnZVNpemUpLm1hcChyZWNvcmQgPT4gewogICAgICAgIGNvbnN0IGF1ZGlvPXJlY29yZC5hdWRpb0NvbGxlY3RlZD8ocmVjb3JkLmF1ZGlvcy5sZW5ndGg/aWNvbignbXVzaWMnKStyZWNvcmQuYXVkaW9zLmxlbmd0aCsn5p2h5pKt5pS+6K6w5b2VJzonPHNwYW4gY2xhc3M9Im11dGVkIj7mnKrmkq3mlL7pn7PpopE8L3NwYW4+Jyk6JzxzcGFuIGNsYXNzPSJtdXRlZCI+6Z+z6aKR5pWw5o2u5pyq6YeH6ZuGPC9zcGFuPic7CiAgICAgICAgcmV0dXJuICc8dHI+PHRkIGNsYXNzPSJtb25vIj4nK2NvcHkocmVjb3JkLmlkKSsnPC90ZD48dGQgY2xhc3M9Im51bWVyaWMiPicrY29weShyZWNvcmQudWlkKSsnPC90ZD48dGQgY2xhc3M9Im51bWVyaWMiPicrZXNjKHJlY29yZC5zdGFydCkrJzwvdGQ+PHRkIGNsYXNzPSJudW1lcmljIj4nKyhyZWNvcmQuZW5kP2VzYyhyZWNvcmQuZW5kKTonPHNwYW4gY2xhc3M9Im1pc3NpbmctZW5kIiB0aXRsZT0i5byC5bi45Lit5pat77yM55yf5a6e57uT5p2f5pe26Ze05pyq6YeH6ZuGIj7igJQ8L3NwYW4+JykrJzwvdGQ+PHRkPicrYmFkZ2UocmVjb3JkLmludGVycnVwdGVkKSsnPC90ZD48dGQ+PHNwYW4gY2xhc3M9ImF1ZGlvLXN1bW1hcnkiPicrYXVkaW8rJzwvc3Bhbj48L3RkPjx0ZCBjbGFzcz0ibnVtZXJpYyI+Jytlc2MocmVjb3JkLnVwZGF0ZWRBdCkrJzwvdGQ+PHRkPjxidXR0b24gY2xhc3M9ImxpbmstYnV0dG9uIiBkYXRhLWRldGFpbD0iJytlc2MocmVjb3JkLmlkKSsnIj7mn6XnnIvor6bmg4U8L2J1dHRvbj48L3RkPjwvdHI+JzsKICAgICAgfSkuam9pbignJyk7CiAgICAgIGNvbnN0IHBhZ2VOdW1iZXJzPVtdO2xldCBmaXJzdD1NYXRoLm1heCgxLHN0YXRlLnBhZ2UtMik7bGV0IGxhc3Q9TWF0aC5taW4ocGFnZXMsZmlyc3QrNCk7Zmlyc3Q9TWF0aC5tYXgoMSxsYXN0LTQpO2ZvcihsZXQgbj1maXJzdDtuPD1sYXN0O24rKylwYWdlTnVtYmVycy5wdXNoKG4pOwogICAgICAkKCdwYWdpbmF0aW9uJykuaW5uZXJIVE1MPSc8c3Bhbj7lhbEgPHNwYW4gY2xhc3M9Im51bWVyaWMiPicrY291bnQrJzwvc3Bhbj4g5p2h6K6w5b2VPC9zcGFuPjxkaXYgY2xhc3M9InBhZ2luYXRpb24tY29udHJvbHMiPjxzZWxlY3QgY2xhc3M9InBhZ2Utc2l6ZSIgaWQ9InBhZ2VTaXplIiBhcmlhLWxhYmVsPSLmr4/pobXorrDlvZXmlbAiPicrWzIwLDUwLDEwMF0ubWFwKG49Pic8b3B0aW9uIHZhbHVlPSInK24rJyIgJysobj09PXN0YXRlLnBhZ2VTaXplPydzZWxlY3RlZCc6JycpKyc+JytuKyfmnaEgLyDpobU8L29wdGlvbj4nKS5qb2luKCcnKSsnPC9zZWxlY3Q+PGJ1dHRvbiBjbGFzcz0icGFnZS1idXR0b24iIGRhdGEtcGFnZT0iJysoc3RhdGUucGFnZS0xKSsnIiAnKyhzdGF0ZS5wYWdlPT09MT8nZGlzYWJsZWQnOicnKSsnIGFyaWEtbGFiZWw9IuS4iuS4gOmhtSI+JytpY29uKCdsZWZ0JykrJzwvYnV0dG9uPicrcGFnZU51bWJlcnMubWFwKG49Pic8YnV0dG9uIGNsYXNzPSJwYWdlLWJ1dHRvbiAnKyhuPT09c3RhdGUucGFnZT8nY3VycmVudCc6JycpKyciIGRhdGEtcGFnZT0iJytuKyciICcrKG49PT1zdGF0ZS5wYWdlPydhcmlhLWN1cnJlbnQ9InBhZ2UiJzonJykrJz4nK24rJzwvYnV0dG9uPicpLmpvaW4oJycpKyc8YnV0dG9uIGNsYXNzPSJwYWdlLWJ1dHRvbiIgZGF0YS1wYWdlPSInKyhzdGF0ZS5wYWdlKzEpKyciICcrKHN0YXRlLnBhZ2U+PXBhZ2VzPydkaXNhYmxlZCc6JycpKycgYXJpYS1sYWJlbD0i5LiL5LiA6aG1Ij4nK2ljb24oJ3JpZ2h0JykrJzwvYnV0dG9uPjxzcGFuIGNsYXNzPSJqdW1wLWxhYmVsIiBzdHlsZT0ibWFyZ2luLWxlZnQ6OXB4Ij7liY3lvoA8L3NwYW4+PGlucHV0IGNsYXNzPSJqdW1wLWlucHV0IiBpZD0ianVtcFBhZ2UiIHZhbHVlPSInK3N0YXRlLnBhZ2UrJyIgYXJpYS1sYWJlbD0i6Lez6L2s6aG156CBIiBpbnB1dG1vZGU9Im51bWVyaWMiPjxzcGFuIGNsYXNzPSJqdW1wLWxhYmVsIj7pobU8L3NwYW4+PC9kaXY+JzsKICAgICAgdXBkYXRlRGVtbygpOwogICAgfQogICAgZnVuY3Rpb24gcXVlcnkoKXsKICAgICAgY29uc3QgdGlja2V0PSsrc3RhdGUucmVxdWVzdDtjb25zdCB1aWQ9JCgndWlkSW5wdXQnKS52YWx1ZS50cmltKCk7Y29uc3Qgc3RhcnQ9JCgnc3RhcnREYXRlJykudmFsdWU7Y29uc3QgZW5kPSQoJ2VuZERhdGUnKS52YWx1ZTsKICAgICAgJCgndWlkSW5wdXQnKS52YWx1ZT11aWQ7c2V0TG9hZGluZyhmYWxzZSk7c2hvd0Vycm9yKCcnKTsKICAgICAgaWYoIXVpZCl7c2hvd0Vycm9yKCfor7fovpPlhaXnlKjmiLdVSUQnKTskKCd1aWRJbnB1dCcpLmZvY3VzKCk7cmV0dXJuO30KICAgICAgaWYoIS9eXGQrJC8udGVzdCh1aWQpKXtzaG93RXJyb3IoJ+eUqOaIt1VJROagvOW8j+mUmeivr++8jOivt+i+k+WFpeaVsOWtl1VJRCcpOyQoJ3VpZElucHV0JykuZm9jdXMoKTtyZXR1cm47fQogICAgICBpZihCb29sZWFuKHN0YXJ0KSE9PUJvb2xlYW4oZW5kKSl7c2hvd0Vycm9yKCfor7fooaXlhajnm5HmtYvml7bpl7TnmoTotbfmraLml6XmnJ8nKTsoIXN0YXJ0PyQoJ3N0YXJ0RGF0ZScpOiQoJ2VuZERhdGUnKSkuZm9jdXMoKTtyZXR1cm47fQogICAgICBpZihzdGFydCYmc3RhcnQ+ZW5kKXtzaG93RXJyb3IoJ+ebkea1i+aXtumXtOeahOi1t+Wni+aXpeacn+S4jeiDveaZmuS6jue7k+adn+aXpeacnycpOyQoJ3N0YXJ0RGF0ZScpLmZvY3VzKCk7cmV0dXJuO30KICAgICAgY29uc3QgY3JpdGVyaWE9e3VpZCxzdGFydCxlbmR9O3NldExvYWRpbmcodHJ1ZSk7CiAgICAgIHdpbmRvdy5zZXRUaW1lb3V0KCgpPT57CiAgICAgICAgaWYodGlja2V0IT09c3RhdGUucmVxdWVzdClyZXR1cm47c2V0TG9hZGluZyhmYWxzZSk7c3RhdGUucGFnZT0xO3N0YXRlLmNyaXRlcmlhPWNyaXRlcmlhO3N0YXRlLmtpbmQ9YWNjb3VudHMuaGFzKHVpZCk/J3F1ZXJpZWQnOid1bmtub3duJzsKICAgICAgICBzdGF0ZS5yZWNvcmRzPShhY2NvdW50cy5nZXQodWlkKT8ucmVjb3Jkc3x8W10pLmZpbHRlcihyZWNvcmQ9PiFzdGFydHx8KHJlY29yZC5zdGFydC5zbGljZSgwLDEwKT49c3RhcnQmJnJlY29yZC5zdGFydC5zbGljZSgwLDEwKTw9ZW5kKSkuc2xpY2UoKS5zb3J0KChhLGIpPT5iLnN0YXJ0LmxvY2FsZUNvbXBhcmUoYS5zdGFydCl8fGIuaWQubG9jYWxlQ29tcGFyZShhLmlkKSk7CiAgICAgICAgaWYoc3RhdGUua2luZD09PSd1bmtub3duJylzaG93RXJyb3IoJ+eUqOaIt+S4jeWtmOWcqO+8jOivt+ajgOafpVVJRCcpOwogICAgICAgIHJlbmRlckxpc3QoKTskKCdtb25pdG9yU2Nyb2xsJykuc2Nyb2xsVG9wPTA7CiAgICAgIH0sMjQwKTsKICAgIH0KICAgIGZ1bmN0aW9uIHJlc2V0KCl7c3RhdGUucmVxdWVzdCsrO3NldExvYWRpbmcoZmFsc2UpO3Nob3dFcnJvcignJyk7JCgncXVlcnlGb3JtJykucmVzZXQoKTtzdGF0ZS5jcml0ZXJpYT1udWxsO3N0YXRlLnJlY29yZHM9W107c3RhdGUucGFnZT0xO3N0YXRlLnBhZ2VTaXplPTIwO3N0YXRlLmtpbmQ9J2luaXRpYWwnO3JlbmRlckxpc3QoKTskKCdtb25pdG9yU2Nyb2xsJykuc2Nyb2xsVG9wPTA7JCgndWlkSW5wdXQnKS5mb2N1cygpO30KICAgIGZ1bmN0aW9uIG9wZW5EZXRhaWwoaWQpewogICAgICBjb25zdCByZWNvcmQ9c3RhdGUucmVjb3Jkcy5maW5kKGl0ZW09Pml0ZW0uaWQ9PT1pZCk7aWYoIXJlY29yZClyZXR1cm47CiAgICAgIHN0YXRlLndvcmtzcGFjZVNjcm9sbD0kKCd3b3Jrc3BhY2UnKS5zY3JvbGxUb3A7c3RhdGUudGFibGVTY3JvbGw9JCgnbW9uaXRvclNjcm9sbCcpLnNjcm9sbFRvcDtzdGF0ZS52aWV3PSdkZXRhaWwnO3N0YXRlLnJlY29yZD1yZWNvcmQ7CiAgICAgICQoJ2xpc3RWaWV3JykuaGlkZGVuPXRydWU7JCgnZGV0YWlsVmlldycpLmhpZGRlbj1mYWxzZTskKCd3b3Jrc3BhY2UnKS5zY3JvbGxUb3A9MDsKICAgICAgJCgnZGV0YWlsU3VidGl0bGUnKS50ZXh0Q29udGVudD0n55uR5rWL6K6w5b2VICcrcmVjb3JkLmlkOwogICAgICBjb25zdCBmaWVsZHM9W1sn55So5oi3IFVJRCcsY29weShyZWNvcmQudWlkKV0sWyfnm5HmtYvorrDlvZUgSUQnLGNvcHkocmVjb3JkLmlkKV0sWyfmmK/lkKblvILluLjkuK3mlq0nLGJhZGdlKHJlY29yZC5pbnRlcnJ1cHRlZCldLFsn5byA5aeL5pe26Ze0Jyxlc2MocmVjb3JkLnN0YXJ0KV0sWyfnu5PmnZ/ml7bpl7QnLHJlY29yZC5lbmQ/ZXNjKHJlY29yZC5lbmQpOic8c3Bhbj7igJQ8L3NwYW4+PHNwYW4gY2xhc3M9ImV4cGxhaW4iPuecn+Wunue7k+adn+aXtumXtOacqumHh+mbhjwvc3Bhbj4nXSxbJ+acgOWQjuaVsOaNruabtOaWsOaXtumXtCcsZXNjKHJlY29yZC51cGRhdGVkQXQpXV07CiAgICAgICQoJ2RldGFpbEdyaWQnKS5pbm5lckhUTUw9ZmllbGRzLm1hcCgoW25hbWUsdmFsdWVdKT0+JzxkaXY+PGR0PicrbmFtZSsnPC9kdD48ZGQgY2xhc3M9Im51bWVyaWMiPicrdmFsdWUrJzwvZGQ+PC9kaXY+Jykuam9pbignJyk7CiAgICAgICQoJ2ludGVycnVwdGlvbk5vdGUnKS5pbm5lckhUTUw9JzxkaXYgY2xhc3M9ImludGVycnVwdGlvbi1ub3RlICcrKHJlY29yZC5pbnRlcnJ1cHRlZD8nYWxlcnQnOicnKSsnIj4nK2ljb24oJ2luZm8nKSsnPGRpdj4nKyhyZWNvcmQuaW50ZXJydXB0ZWQ/JzxzdHJvbmc+5byC5bi45Lit5pat6K+05piOPC9zdHJvbmc+JzonJykrZXNjKHJlY29yZC5pbnRlcnJ1cHRpb25SZWFzb24pKyc8L2Rpdj48L2Rpdj4nOwogICAgICBjb25zdCBhdWRpb3M9cmVjb3JkLmF1ZGlvcy5zbGljZSgpLnNvcnQoKGEsYik9PmEuc3RhcnQubG9jYWxlQ29tcGFyZShiLnN0YXJ0KXx8YS5pZC5sb2NhbGVDb21wYXJlKGIuaWQpKTsKICAgICAgJCgnYXVkaW9Db3VudCcpLnRleHRDb250ZW50PXJlY29yZC5hdWRpb0NvbGxlY3RlZD8n5YWxICcrYXVkaW9zLmxlbmd0aCsnIOadoeaSreaUvuiusOW9lSc6Jyc7CiAgICAgICQoJ2F1ZGlvVGFibGUnKS5oaWRkZW49IWF1ZGlvcy5sZW5ndGg7JCgnYXVkaW9FbXB0eScpLmhpZGRlbj0hIWF1ZGlvcy5sZW5ndGg7CiAgICAgIGlmKCFhdWRpb3MubGVuZ3RoKSQoJ2F1ZGlvRW1wdHknKS5pbm5lckhUTUw9cmVjb3JkLmF1ZGlvQ29sbGVjdGVkP2VtcHR5KCfmnKzmrKHnm5HmtYvmnJ/pl7TmnKrmkq3mlL7pn7PpopEnLCflt7Lnoa7orqTmnKzmrKHnm5HmtYvmsqHmnInlrp7pmYXmkq3mlL7orrDlvZUnLHRydWUpOmVtcHR5KCfpn7PpopHmlbDmja7mnKrph4fpm4YnLCflvZPliY3mnKrph4fpm4bliLDmnKzmrKHnm5HmtYvnmoTpn7PpopHmlbDmja7vvIzkuI3og73mja7mraTliKTmlq3mnKrmkq3mlL4nLHRydWUpOwogICAgICAkKCdhdWRpb0JvZHknKS5pbm5lckhUTUw9YXVkaW9zLm1hcChhdWRpbz0+Jzx0cj48dGQgY2xhc3M9Im1vbm8iPicrZXNjKGF1ZGlvLmlkKSsnPC90ZD48dGQgY2xhc3M9Im1vbm8iPicrZXNjKGF1ZGlvLmF1ZGlvSWQpKyc8L3RkPjx0ZCBjbGFzcz0iYXVkaW8tbmFtZSIgdGl0bGU9IicrZXNjKGF1ZGlvLm5hbWUpKyciPicraWNvbignbXVzaWMnKStlc2MoYXVkaW8ubmFtZSkrJzwvdGQ+PHRkIGNsYXNzPSJudW1lcmljIj4nK2VzYyhhdWRpby5zdGFydCkrJzwvdGQ+PHRkIGNsYXNzPSJudW1lcmljIj4nKyhhdWRpby5lbmQ/ZXNjKGF1ZGlvLmVuZCk6JzxzcGFuIGNsYXNzPSJtaXNzaW5nLWVuZCI+4oCUPC9zcGFuPicpKyc8L3RkPjx0ZD4nKyhhdWRpby5wYXJ0aWFsPyc8c3BhbiBjbGFzcz0icGFydGlhbC10aW1lIj7lt7Lph4fpm4bpg6jliIbvvJonK2R1cmF0aW9uKGF1ZGlvLnNlY29uZHMpKyc8L3NwYW4+JzonPHNwYW4gY2xhc3M9Im51bWVyaWMiPicrZHVyYXRpb24oYXVkaW8uc2Vjb25kcykrJzwvc3Bhbj4nKSsnPC90ZD48L3RyPicpLmpvaW4oJycpOwogICAgICAkKCdiYWNrQnV0dG9uJykuZm9jdXMoe3ByZXZlbnRTY3JvbGw6dHJ1ZX0pOwogICAgfQogICAgZnVuY3Rpb24gYmFjaygpe2lmKHN0YXRlLnZpZXchPT0nZGV0YWlsJylyZXR1cm47c3RhdGUudmlldz0nbGlzdCc7c3RhdGUucmVjb3JkPW51bGw7JCgnZGV0YWlsVmlldycpLmhpZGRlbj10cnVlOyQoJ2xpc3RWaWV3JykuaGlkZGVuPWZhbHNlOyQoJ3dvcmtzcGFjZScpLnNjcm9sbFRvcD1zdGF0ZS53b3Jrc3BhY2VTY3JvbGw7JCgnbW9uaXRvclNjcm9sbCcpLnNjcm9sbFRvcD1zdGF0ZS50YWJsZVNjcm9sbDt9CiAgICBsZXQgdG9hc3RUaW1lcjsKICAgIGZ1bmN0aW9uIHRvYXN0KG1lc3NhZ2Upe3dpbmRvdy5jbGVhclRpbWVvdXQodG9hc3RUaW1lcik7JCgndG9hc3QnKS50ZXh0Q29udGVudD1tZXNzYWdlOyQoJ3RvYXN0JykuaGlkZGVuPWZhbHNlO3RvYXN0VGltZXI9d2luZG93LnNldFRpbWVvdXQoKCk9PiQoJ3RvYXN0JykuaGlkZGVuPXRydWUsMTgwMCk7fQogICAgYXN5bmMgZnVuY3Rpb24gY29weVRleHQodGV4dCl7dHJ5e2lmKG5hdmlnYXRvci5jbGlwYm9hcmQ/LndyaXRlVGV4dCl7YXdhaXQgbmF2aWdhdG9yLmNsaXBib2FyZC53cml0ZVRleHQodGV4dCk7fWVsc2V7dGhyb3cgbmV3IEVycm9yKCdmYWxsYmFjaycpO310b2FzdCgn5bey5aSN5Yi2ICcrdGV4dCk7fWNhdGNoe2NvbnN0IGFyZWE9ZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgndGV4dGFyZWEnKTthcmVhLnZhbHVlPXRleHQ7YXJlYS5zdHlsZS5jc3NUZXh0PSdwb3NpdGlvbjpmaXhlZDtsZWZ0Oi05OTk5cHg7dG9wOjAnO2RvY3VtZW50LmJvZHkuYXBwZW5kKGFyZWEpO2FyZWEuc2VsZWN0KCk7Y29uc3QgY29waWVkPWRvY3VtZW50LmV4ZWNDb21tYW5kKCdjb3B5Jyk7YXJlYS5yZW1vdmUoKTt0b2FzdChjb3BpZWQ/J+W3suWkjeWItiAnK3RleHQ6J+WkjeWItuacquaIkOWKn++8jOivt+mAieS4reaWh+acrOWkjeWIticpO319CiAgICAkKCdkZW1vQWNjb3VudHMnKS5pbnNlcnRBZGphY2VudEhUTUwoJ2JlZm9yZWVuZCcsZml4dHVyZS5hY2NvdW50cy5tYXAoYWNjb3VudD0+JzxidXR0b24gdHlwZT0iYnV0dG9uIiBjbGFzcz0iZGVtby1jaGlwIiBkYXRhLWRlbW89IicrZXNjKGFjY291bnQudWlkKSsnIiB0aXRsZT0iJytlc2MoYWNjb3VudC5ub3RlKSsnIj48c3Ryb25nPicrZXNjKGFjY291bnQudWlkKSsnPC9zdHJvbmc+Jytlc2MoYWNjb3VudC5sYWJlbCkrJzwvYnV0dG9uPicpLmpvaW4oJycpKTsKICAgICQoJ3F1ZXJ5Rm9ybScpLmFkZEV2ZW50TGlzdGVuZXIoJ3N1Ym1pdCcsZXZlbnQ9PntldmVudC5wcmV2ZW50RGVmYXVsdCgpO3F1ZXJ5KCk7fSk7JCgncmVzZXRCdXR0b24nKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycscmVzZXQpOwogICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLGV2ZW50PT57CiAgICAgIGNvbnN0IGRlbW89ZXZlbnQudGFyZ2V0LmNsb3Nlc3QoJ1tkYXRhLWRlbW9dJyk7aWYoZGVtbyl7JCgndWlkSW5wdXQnKS52YWx1ZT1kZW1vLmRhdGFzZXQuZGVtbzskKCdzdGFydERhdGUnKS52YWx1ZT0nJzskKCdlbmREYXRlJykudmFsdWU9Jyc7cXVlcnkoKTtyZXR1cm47fQogICAgICBjb25zdCBkZXRhaWw9ZXZlbnQudGFyZ2V0LmNsb3Nlc3QoJ1tkYXRhLWRldGFpbF0nKTtpZihkZXRhaWwpe29wZW5EZXRhaWwoZGV0YWlsLmRhdGFzZXQuZGV0YWlsKTtyZXR1cm47fQogICAgICBjb25zdCBwYWdlPWV2ZW50LnRhcmdldC5jbG9zZXN0KCdbZGF0YS1wYWdlXScpO2lmKHBhZ2UmJiFwYWdlLmRpc2FibGVkKXtzdGF0ZS5wYWdlPU51bWJlcihwYWdlLmRhdGFzZXQucGFnZSk7cmVuZGVyTGlzdCgpOyQoJ21vbml0b3JTY3JvbGwnKS5zY3JvbGxUb3A9MDtyZXR1cm47fQogICAgICBjb25zdCBjb3B5QnV0dG9uPWV2ZW50LnRhcmdldC5jbG9zZXN0KCdbZGF0YS1jb3B5XScpO2lmKGNvcHlCdXR0b24pY29weVRleHQoY29weUJ1dHRvbi5kYXRhc2V0LmNvcHkpOwogICAgfSk7CiAgICAkKCdwYWdpbmF0aW9uJykuYWRkRXZlbnRMaXN0ZW5lcignY2hhbmdlJyxldmVudD0+e2lmKGV2ZW50LnRhcmdldC5pZD09PSdwYWdlU2l6ZScpe3N0YXRlLnBhZ2VTaXplPU51bWJlcihldmVudC50YXJnZXQudmFsdWUpO3N0YXRlLnBhZ2U9MTtyZW5kZXJMaXN0KCk7JCgnbW9uaXRvclNjcm9sbCcpLnNjcm9sbFRvcD0wO319KTsKICAgICQoJ3BhZ2luYXRpb24nKS5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJyxldmVudD0+e2lmKGV2ZW50LnRhcmdldC5pZD09PSdqdW1wUGFnZScmJmV2ZW50LmtleT09PSdFbnRlcicpe2V2ZW50LnByZXZlbnREZWZhdWx0KCk7Y29uc3Qgbj1OdW1iZXIoZXZlbnQudGFyZ2V0LnZhbHVlKTtpZihOdW1iZXIuaXNJbnRlZ2VyKG4pJiZuPj0xJiZuPD1NYXRoLm1heCgxLE1hdGguY2VpbChzdGF0ZS5yZWNvcmRzLmxlbmd0aC9zdGF0ZS5wYWdlU2l6ZSkpKXtzdGF0ZS5wYWdlPW47cmVuZGVyTGlzdCgpOyQoJ21vbml0b3JTY3JvbGwnKS5zY3JvbGxUb3A9MDt9ZWxzZXt0b2FzdCgn6K+36L6T5YWl5pyJ5pWI6aG156CBJyk7ZXZlbnQudGFyZ2V0LnZhbHVlPXN0YXRlLnBhZ2U7fX19KTsKICAgICQoJ2JhY2tCdXR0b24nKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsYmFjayk7JCgnbmF2U2xlZXAnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsYmFjayk7CiAgICAkKCdjb2xsYXBzZU1lbnUnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsKCk9Pntjb25zdCBjb2xsYXBzZWQ9ZG9jdW1lbnQuYm9keS5jbGFzc0xpc3QudG9nZ2xlKCdjb2xsYXBzZWQnKTskKCdjb2xsYXBzZU1lbnUnKS5zZXRBdHRyaWJ1dGUoJ2FyaWEtbGFiZWwnLGNvbGxhcHNlZD8n5bGV5byA5L6n6L656I+c5Y2VJzon5pS26LW35L6n6L656I+c5Y2VJyk7JCgnY29sbGFwc2VNZW51JykudGl0bGU9Y29sbGFwc2VkPyflsZXlvIDkvqfovrnoj5zljZUnOifmlLbotbfkvqfovrnoj5zljZUnO30pOwogICAgJCgndXNlckdyb3VwJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCgpPT57Y29uc3QgZXhwYW5kZWQ9JCgndXNlckdyb3VwJykuZ2V0QXR0cmlidXRlKCdhcmlhLWV4cGFuZGVkJykhPT0ndHJ1ZSc7JCgndXNlckdyb3VwJykuc2V0QXR0cmlidXRlKCdhcmlhLWV4cGFuZGVkJyxTdHJpbmcoZXhwYW5kZWQpKTskKCd1c2VyU3VibWVudScpLmhpZGRlbj0hZXhwYW5kZWQ7JCgnZ3JvdXBDaGV2cm9uJykuc3R5bGUudHJhbnNmb3JtPWV4cGFuZGVkPydyb3RhdGUoMTgwZGVnKSc6J3JvdGF0ZSgwZGVnKSc7fSk7CiAgICBmb3IoY29uc3QgaWQgb2YgWyd1aWRJbnB1dCcsJ3N0YXJ0RGF0ZScsJ2VuZERhdGUnXSkkKGlkKS5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsKCk9PntpZihzdGF0ZS5sb2FkaW5nKXtzdGF0ZS5yZXF1ZXN0Kys7c2V0TG9hZGluZyhmYWxzZSk7fXNob3dFcnJvcignJyk7fSk7CiAgICByZW5kZXJMaXN0KCk7CiAgfSkoKTsKICA8L3NjcmlwdD4KCjwvYm9keT4KPC9odG1sPgo="
};
const EMBED_URLS = {};
function embedUrlOf(key) {
  if (!EMBED_URLS[key]) {
    const bin = atob(EMBED_B64[key]);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const html = new TextDecoder('utf-8').decode(bytes);
    EMBED_URLS[key] = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  }
  return EMBED_URLS[key];
}
function embedPageHTML(key) {
  return '<div class="embed-page"><iframe class="embed-frame" src="' + embedUrlOf(key) + '" title="' + esc(PAGES[key].tab) + '"></iframe></div>';
}

/* =========================================================
   全局事件
   ========================================================= */
function readFilterInputs() {
  UI.filter = {
    name: ($('#f-name') || {}).value || '',
    kind: ($('#f-kind') || {}).value || '',
    legacyType: ($('#f-legacy-type') || {}).value || '',
    status: ($('#f-status') || {}).value || ''
  };
}
function contentAddMode() { openContentModal(null, 'add'); }
function copyContent(id) {
  const src = CONTENT.find(function (c) { return c.id === id; });
  if (!src) return;
  const copy = deepCopyContent(src);
  copy.id = Math.max.apply(null, CONTENT.map(function (c) { return c.id; })) + 1;
  copy.name = src.name + '（副本）';
  CONTENT.unshift(copy);
  refreshContentTable();
  toast('已复制为内容 ID ' + copy.id);
}

document.addEventListener('click', function (e) {
  const closeBtn = e.target.closest('[data-act="modal-close"]');
  if (closeBtn) { tryCloseModal(); return; }
  const nav = e.target.closest('[data-nav]');
  if (nav) { navigate(nav.dataset.nav); return; }
  const subgroup = e.target.closest('[data-subgroup]');
  if (subgroup) {
    const parent = SIDE_MENU.find(function (m) { return m.children; }).children.find(function (c) { return c.key === subgroup.dataset.subgroup; });
    if (parent) { parent.open = !parent.open; renderSidebar(); }
    return;
  }
  const group = e.target.closest('[data-group]');
  if (group) {
    const item = SIDE_MENU.find(function (m) { return m.key === group.dataset.group; });
    if (item && item.children) { item.open = !item.open; renderSidebar(); }
    return;
  }
  const tabClose = e.target.closest('[data-tab-close]');
  if (tabClose) {
    e.stopPropagation();
    const key = tabClose.dataset.tabClose;
    UI.tabs = UI.tabs.filter(function (t) { return t.key !== key; });
    if (UI.active === key) {
      if (UI.tabs.length) UI.active = UI.tabs[UI.tabs.length - 1].key;
      else UI.active = null;
    }
    if (UI.active) navigate(UI.active);
    else { renderTabs(); renderBreadcrumb(); $('#content').innerHTML = '<div class="placeholder" style="margin-top:40px"><div class="ph-icon">▤</div><h3>没有打开的页签</h3><p>点击左侧「内容配置管理」下的二级页面重新打开。</p></div>'; }
    return;
  }
  const tabSwitch = e.target.closest('[data-tab-switch]');
  if (tabSwitch) { navigate(tabSwitch.dataset.tabSwitch); return; }
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;
  const id = el.dataset.id != null ? (isNaN(parseInt(el.dataset.id, 10)) ? el.dataset.id : parseInt(el.dataset.id, 10)) : null;
  switch (act) {
    case 'mr-search': readMrFilter(); UI.mr.page = 1; renderPage(); toast('筛选完成，共 ' + mrFiltered().length + ' 条', 'info'); break;
    case 'mr-reset': UI.mr.filter = { orderNo: '', uid: '', status: 'open' }; UI.mr.page = 1; renderPage(); toast('筛选条件已重置', 'info'); break;
    case 'mr-page': UI.mr.page = parseInt(el.dataset.p, 10) || 1; renderPage(); break;
    case 'mr-add': openManualRefundModal(); break;
    case 'mr-order-del': delMrOrder(parseInt(el.dataset.i, 10)); break;
    case 'mr-submit': saveManualRefund(); break;
    case 'mr-cancel': tryCloseModal(); break;
    case 'chg-search':
      UI.challenge.filter = {
        id: ($('#chg-f-id') || {}).value || '',
        title: ($('#chg-f-title') || {}).value || '',
        status: ($('#chg-f-status') || {}).value || ''
      };
      UI.challenge.page = 1;
      renderPage();
      toast('筛选完成，共 ' + chgFiltered().length + ' 条', 'info');
      break;
    case 'chg-reset':
      UI.challenge.filter = { id: '', title: '', status: '' };
      UI.challenge.page = 1;
      renderPage();
      toast('筛选条件已重置', 'info');
      break;
    case 'chg-add': openChallengePageModal(null); break;
    case 'chg-prev': if (UI.challenge.page > 1) { UI.challenge.page--; renderPage(); } break;
    case 'chg-next': UI.challenge.page++; renderPage(); break;
    case 'chg-copy': copyChallengeLink(id); break;
    case 'chg-preview': openChallengePreviewModal(id); break;
    case 'chg-rule': openChallengeRuleModal(id); break;
    case 'chg-page': openChallengePageModal(id); break;
    case 'chg-retain': openChallengeRetainModal(id); break;
    case 'chg-incentive': openChallengeIncentiveModal(id); break;
    case 'chg-toggle': {
      const target = CHALLENGES.find(function (c) { return c.id === id; });
      if (target) {
        if (!chgCanToggle(target)) {
          toast('请先完成「规则编辑」与「页面编辑」后再操作上架/下架', 'error');
          break;
        }
        target.status = target.status === 'on' ? 'off' : 'on';
        renderPage();
        toast('挑战赛 ID ' + target.id + ' 已' + (target.status === 'on' ? '上架' : '下架'));
      }
      break;
    }
    case 'content-search': readFilterInputs(); refreshContentTable(); toast('筛选完成，共 ' + filterContent().length + ' 条', 'info'); break;
    case 'content-reset': UI.filter = { name: '', kind: '', legacyType: '', status: '' }; UI.chapterId = null; UI.featuredAudioId = null; navigate('content'); toast('筛选条件已重置', 'info'); break;
    case 'content-add': contentAddMode(); break;
    case 'mix-add': openMixModal(null); break;
    case 'mix-edit': openMixModal(id); break;
    case 'mix-save': saveMix(); break;
    case 'mix-track-add': addMixTrack(); break;
    case 'mix-track-del': delMixTrack(parseInt(el.dataset.i, 10)); break;
    case 'mix-track-up': moveMixTrack(parseInt(el.dataset.i, 10), -1); break;
    case 'mix-track-down': moveMixTrack(parseInt(el.dataset.i, 10), 1); break;
    case 'mix-refresh': refreshMixPage(); toast('列表已刷新', 'info'); break;
    case 'mix-del': confirmDeleteMix(id); break;
    case 'mix-del-confirm': { MIXES = MIXES.filter(function (x) { return x.id !== id; }); closeModal(); refreshMixPage(); toast('混音已删除'); break; }
    case 'fa-back': UI.featuredAudioId = null; renderPage(); break;
    case 'fa-add': openFeaturedAudioModal(); break;
    case 'fa-audio-save': saveFeaturedAudioModal(); break;
    case 'fa-save': if (validateFeaturedAudio(true)) { toast('精选白噪音音频已保存'); } break;
    case 'fa-up': moveFeaturedAudio(parseInt(el.dataset.i, 10), -1); break;
    case 'fa-down': moveFeaturedAudio(parseInt(el.dataset.i, 10), 1); break;
    case 'fa-del': { const it = currentFeaturedAudio(); if (it) { it.refTracks.splice(parseInt(el.dataset.i, 10), 1); UI.faErrors = []; refreshFeaturedAudioPage(); } break; }
    case 'content-refresh': refreshContentTable(); toast('列表已刷新', 'info'); break;
    case 'edit': openContentModal(id, 'edit'); break;
    case 'view': { const it = CONTENT.find(function (c) { return c.id === id; }); if (it && it.kind === 'series') { UI.chapterId = id; renderPage(); } else if (it && it.legacyType === '白噪音' && it.topFeatured) { UI.featuredAudioId = id; renderPage(); } else { openContentModal(id, 'view'); } break; }
    case 'chapter-back': UI.chapterId = null; renderPage(); break;
    case 'chapter-add': openChapterModal(UI.chapterId, null); break;
    case 'chapter-edit': openChapterModal(UI.chapterId, parseInt(el.dataset.i, 10)); break;
    case 'chapter-del': { const se = currentSeries(); if (se) { se.chapters.splice(parseInt(el.dataset.i, 10), 1); toast('小课已删除'); renderPage(); } break; }
    case 'chapter-save': collectAndSaveChapter(); break;
    case 'chapter-pick-audio': { const inp = $('#up-chapter-audio-input'); if (inp) inp.click(); break; }
    case 'copy': copyContent(id); break;
    case 'content-save': collectAndSaveContent(); break;
    case 'pick-upload': { const input = $('#up-' + el.dataset.target + '-input'); if (input) input.click(); break; }
    case 'clear-upload': { if (UI.modal) { UI.modal['upload_' + el.dataset.target] = null; renderUploadPreview(el.dataset.target); const n = $('#up-' + el.dataset.target + '-name'); if (n) n.textContent = ''; updateContentPreviews(); } break; }
    case 'pick-audio': { const inp = $('#up-audio-input'); if (inp) inp.click(); break; }
    case 'series-add': { const its = UI.modal.data.seriesItems || (UI.modal.data.seriesItems = []); its.push({ source: 'upload', audio: '', contentId: '', name: '', duration: '', trial: '', cover11: null }); UI.modal.seriesErrors = []; renderSeriesRows(); break; }
    case 'series-del': { UI.modal.data.seriesItems.splice(parseInt(el.dataset.i, 10), 1); UI.modal.seriesErrors = []; renderSeriesRows(); break; }
    case 'series-up': { const i = parseInt(el.dataset.i, 10); const its = UI.modal.data.seriesItems; if (i > 0) { const t = its[i - 1]; its[i - 1] = its[i]; its[i] = t; renderSeriesRows(); } break; }
    case 'series-down': { const i = parseInt(el.dataset.i, 10); const its = UI.modal.data.seriesItems; if (i < its.length - 1) { const t = its[i + 1]; its[i + 1] = its[i]; its[i] = t; renderSeriesRows(); } break; }
    case 'series-pick-cover': { const inp = document.querySelector('[data-series-file="' + el.dataset.i + '"][data-ck="' + el.dataset.ck + '"]'); if (inp) inp.click(); break; }
    case 'rank-tab': UI.rankPreview.tab = el.dataset.tab; refreshRankPreview(); break;
    case 'rank-page': UI.rankPreview.page = parseInt(el.dataset.page, 10); refreshRankPreview(); break;
    case 'rank-clear': { rankDraft[parseInt(el.dataset.pos, 10) - 1] = { id: '', subtitle: '' }; rankError[parseInt(el.dataset.pos, 10) - 1] = null; refreshRankRow(parseInt(el.dataset.pos, 10)); refreshRankPreview(); break; }
    case 'rank-save': validateAndSaveRank(); break;
    case 'search-add': openSearchModal(null); break;
    case 'search-edit': openSearchModal(id); break;
    case 'search-toggle': { const s = SEARCH.find(function (x) { return x.id === id; }); if (s) { s.status = s.status === 'on' ? 'off' : 'on'; refreshSearchPage(); toast('「' + s.word + '」已' + (s.status === 'on' ? '启用' : '禁用')); } break; }
    case 'search-del': { SEARCH = SEARCH.filter(function (x) { return x.id !== id; }); refreshSearchPage(); toast('搜索词已删除'); break; }
    case 'search-save': saveSearch(); break;
    case 'search-chip': toast('执行搜索：' + el.dataset.word, 'info'); break;
  }
});
document.addEventListener('input', function (e) {
  const t = e.target;
  if (t.dataset && t.dataset.ref != null) {
    const i = parseInt(t.dataset.ref, 10);
    if (UI.modal && UI.modal.data && UI.modal.data.refTracks && UI.modal.data.refTracks[i]) {
      const it = UI.modal.data.refTracks[i];
      it.contentId = t.value;
      const c = findContent(t.value);
      it.name = c ? c.name : '';
      it.duration = c ? (c.audioDuration || '') : '';
      const row = t.closest('tr');
      if (row) {
        const n = row.querySelector('.ref-name-input'); if (n) n.value = it.name;
        const d = row.querySelector('.ref-dur-input'); if (d) d.value = it.duration;
      }
    }
    return;
  }
  if (t.id && /^rank-(id|subtitle)-/.test(t.id)) {
    const pos = parseInt(t.dataset.rankPos, 10);
    const k = t.dataset.rankK;
    rankDraft[pos - 1][k] = t.value;
    rankError[pos - 1] = null;
    refreshRankRow(pos);
    refreshRankPreview();
    return;
  }
  if (t.dataset && t.dataset.series != null) {
    const i = parseInt(t.dataset.series, 10);
    const k = t.dataset.k;
    if (UI.modal && UI.modal.data && UI.modal.data.seriesItems && UI.modal.data.seriesItems[i]) {
      const it = UI.modal.data.seriesItems[i];
      it[k] = t.value;
      if (k === 'contentId') {
        const c = findContent(t.value);
        const row = t.closest('tr');
        if (c && row) {
          if (!it.name) { it.name = c.name; const n = row.querySelector('[data-k="name"]'); if (n) n.value = it.name; }
          if (!it.duration) { it.duration = c.audioDuration || ''; const d = row.querySelector('[data-k="duration"]'); if (d) d.value = it.duration; }
        }
        const hint = document.getElementById('series-lookup-' + i);
        if (hint) hint.innerHTML = seriesLookupText(it);
      }
    }
    return;
  }
  if (t.id === 'm-intro-body') {
    const c = document.getElementById('m-body-count');
    if (c) c.textContent = t.value.replace(/\s/g, '').length;
  }
});
document.addEventListener('change', function (e) {
  const t = e.target;
  if (t.dataset && t.dataset.seriesFile != null) {
    const i = parseInt(t.dataset.seriesFile, 10);
    const ck = t.dataset.ck;
    const f = t.files && t.files[0];
    t.value = '';
    if (f && UI.modal && UI.modal.data.seriesItems && UI.modal.data.seriesItems[i]) {
      handleUpload(f, { imgMax: 2, gifMax: 5, videoMax: 20, ratio: 1, ratioLabel: '1:1' }).then(function (res) {
        UI.modal.data.seriesItems[i][ck] = res;
        renderSeriesRows();
        toast('音频卡片封面已上传', 'info');
      }).catch(function (err) {
        if (err) toast(err, 'error');
      });
    }
    return;
  }
  if (t.dataset && t.dataset.seriesSource != null) {
    const i = parseInt(t.dataset.seriesSource, 10);
    if (UI.modal && UI.modal.data && UI.modal.data.seriesItems[i]) {
      const it = UI.modal.data.seriesItems[i];
      it.source = t.value;
      if (it.source === 'contentId' && it.contentId) {
        const c = findContent(it.contentId);
        if (c) { if (!it.name) it.name = c.name; if (!it.duration) it.duration = c.audioDuration || ''; }
      }
      UI.modal.seriesErrors = [];
      setTimeout(renderSeriesRows, 0);
    }
    return;
  }
  if (t.dataset && t.dataset.series != null && t.dataset.k === 'contentId') {
    const i = parseInt(t.dataset.series, 10);
    if (UI.modal && UI.modal.data && UI.modal.data.seriesItems[i]) {
      const it = UI.modal.data.seriesItems[i];
      const c = findContent(it.contentId);
      if (c) { if (!it.name) it.name = c.name; if (!it.duration) it.duration = c.audioDuration || ''; }
      setTimeout(renderSeriesRows, 0);
    }
    return;
  }
  if (t.closest && t.closest('#modal')) updateContentPreviews();
});
document.addEventListener('dblclick', function (e) {
  const row = e.target.closest('#contentTbody tr[data-row-id]');
  if (row) {
    const id = parseInt(row.dataset.rowId, 10);
    const it = CONTENT.find(function (c) { return c.id === id; });
    if (it && it.kind === 'series') { UI.chapterId = id; renderPage(); } else openContentModal(id, 'edit');
  }
});
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && !$('#modalOverlay').classList.contains('hidden')) closeModal();
});
$('#modalOverlay').addEventListener('click', function (e) {
  if (e.target === $('#modalOverlay')) closeModal();
});

/* =========================================================
   开发旁注：读取现有页面与弹窗状态
   ========================================================= */
const reviewNotes = {
  content: [
    ['列表筛选', '按课程名称、课程分类、课程类型和状态筛选。点「复制」会立即在列表里新增副本，系统分配新 ID，并在名称后加「（副本）」。'],
    ['「查看」的去向', '系列课进入小课列表，精选白噪音进入引用音频列表，其余内容打开只读详情。两种子页面都从内容列表进入。']
  ],
  contentView: [
    ['只读详情', '这里可查看对应内容类型的字段与素材预览。请回列表通过「编辑」修改内容。']
  ],
  contentEdit: [
    ['保存与校验', '名称需 2–30 字符。有细分分类的类型需选择小分类。保存未通过时表单保留，定位到首个标红项。']
  ],
  single: [
    ['普通单课', '保存要求音视频地址与主功效。课程类型决定细分分类和可配置的精选资源位。']
  ],
  white: [
    ['普通白噪音', '保存要求音视频地址、图标、主功效和 #RRGGBB 格式色值。']
  ],
  series: [
    ['系列课头部', '此表单保存系列课的基础资料。保存后从列表点「查看」，进入小课配置。'],
    ['待确认 · 头部保存校验', 'V1.8.2 规划资料要求系列课素材齐备。当前原型的头部保存没有拦截缺少系列课封面或介绍页背景的情况，需确认交付校验。']
  ],
  featuredForm: [
    ['精选白噪音', '课程类型为白噪音且「是否精选」选是时，使用精选白噪音表单，保存需上传白噪音封面。保存后从列表点「查看」配置引用音频。']
  ],
  chapters: [
    ['小课管理', '从系列课的「查看」进入。列表按排序值升序显示。添加或编辑单条小课后回到列表，原型里点删除会直接移除该条。'],
    ['待确认 · 删除与联动', '已上线小课被删除后，客户端缓存和历史播放记录如何处理？是否需要二次确认？']
  ],
  chapterEdit: [
    ['小课保存', '小课名称、音视频地址、1:1 音频卡片封面、上线时间均需填写。校验失败时留在表单，修改后可重新保存。']
  ],
  featured: [
    ['引用规则', '按 ID 引用 2–7 条已启用的普通白噪音单曲。同一音频只能引用一次，精选白噪音和系列课不能作为引用项。'],
    ['编辑与保存', '支持上下移动和移除。原型中的添加、排序、移除会直接改本次会话里的引用列表，「保存」会整体验证条数和引用资格。'],
    ['待确认 · 提交时机', '正式实现中，离开前是否要提示未保存？引用音频后续禁用时，客户端如何处理这组精选？']
  ],
  featuredAdd: [
    ['输入音频 ID', '命中内容时带出名称、时长。保存时校验存在、已启用、普通白噪音单曲且未重复；达到 7 条时无法再添加。']
  ],
  mix: [
    ['混音组成', '一组混音包含封面、功效和 2–7 条不同的普通白噪音单曲。列表按保存的引用顺序展示组成。'],
    ['待确认 · 引用下架', '某条被引用的音频后续禁用时，混音应重新校验、部分播放，还是整体下架？']
  ],
  mixEdit: [
    ['保存校验', '需上传 1:1 封面并选择功效。输入音频 ID 后带出资料，支持调整引用顺序。保存时校验 2–7 条、已启用、普通白噪音单曲且不重复。'],
    ['取消或保存', '在弹窗内编辑引用列表。取消放弃本次编辑，保存通过才更新混音列表。']
  ],
  mixDelete: [
    ['删除确认', '取消保留该组混音。确认只移除混音记录，组成它的音频仍留在内容列表。']
  ],
  rank: [
    ['榜单位置', '可配置 TOP1–TOP10。输入存在且启用的内容 ID，同一 ID 只能出现一次。已配置位置必填副标题，最多 10 字。'],
    ['预览与保存', '右侧手机预览跟随当前编辑内容。保存失败会标红相应位置。保存允许留空，原型提示空位按内容排序兜底。'],
    ['待确认 · 空位兜底', '自动补入的内容需满足哪些资格？排序相同时如何取舍，是否会跳过已经手动配置的内容？']
  ],
  search: [
    ['标签与搜索', '启用的词条进入原型预览，数字排序越小越靠前。后缀只用于展示，点标签时以搜索词本身发起搜索；原型用提示演示。'],
    ['启用与删除', '列表切换启禁用或删除后会立即更新本地列表和预览。'],
    ['待确认 · 预览与规划差异', 'V1.8.2 规划按启用和生效时间筛选，同排序时最近更新优先。当前预览只按启用和排序绘制。列表启用操作也没有复用表单的 6 条上限校验。']
  ],
  searchEdit: [
    ['词条保存', '搜索词需 2–10 字、去除首尾空白后唯一，并通过原型的违规词表校验。以启用状态保存时，最多保留 6 个启用词。'],
    ['生效时间', '表单约定开始留空为立即、结束留空为长期。同时填写时，结束须晚于开始。原型预览尚未按这段时间筛选。']
  ],
  orderManualRefund: [
    ['独立入口', '手动返款从「退款查询」订单行拆出，与「退款查询」「退款审核」「手退款审核」同级；本页只负责申请录入与查询，审核和打款仍在「手退款审核」。'],
    ['列表口径', '执行状态只有「未处理」「返款成功」两个。按每笔返款订单展示一行，金额是该笔订单的本次返款金额，不是整次申请的合计。提交成功只到「未处理」，不等于已打款。'],
    ['筛选与分页', '打开列表默认筛选「未处理」，重置也回到「未处理」；订单号、用户 ID 精确匹配，多个条件为且关系。列表不提供打款、批量重试、删除记录。'],
    ['枚举口径', '订单类型取「21天挑战赛 / 36天挑战赛 / 普通订单」；执行状态取「未处理 / 返款成功」。']
  ],
  manualRefundForm: [
    ['输入 UID 带出订单', '输入用户 ID 后自动匹配该用户名下全部订单，客服只做删除筛选，不再逐条录订单号；换 UID 会整批重新带出。'],
    ['退款原因', '必填下拉单选，选项固定为：支付宝投诉、七鱼用户反馈退款、工商投诉、黑猫投诉、微信投诉、用户电话、邮件反馈、其他。'],
    ['订单类型与状态同步', '订单类型、订单状态随订单带出且只读；订单状态取「未提交 / 未处理 / 返款成功」，只有「未提交」可返款，未处理（已在申请中）和返款成功需删除本行；提交后本单订单状态置为「未处理」。'],
    ['金额与合计', '每行默认带出该单可返金额，可修改但不得超过可返上限；合计实时计算，存在非法金额时不允许提交。'],
    ['提交结果', '按钮置灰防重复提交；成功只提示已进入「手退款审核」，执行状态为未处理。关闭弹窗时若已填写内容会二次确认。']
  ],
  challengeRuleConfig: [
    ['规则与页面彻底解耦', '挑战赛规则独立维护（打卡方式支持多选组合、总天数/打卡天数分离、时长要求）；打卡页 H5 为固定页面，由后端读取规则动态下发。前台挑战成功页固定提供「领取会员（按所购 SKU 新建 0 元订单）」与「全额退款」二选一，后台已移除激励编辑。'],
    ['通过 SKU 关联生效', '在「SKU 配置」里为挑战赛 SKU 选择规则 ID 后，全屏弹窗直接拉起支付或 H5 报名页下单均统一走该规则。']
  ],
  indRuleForm: [
    ['多选组合打卡方式', '支持勾选「睡眠报告」「睡眠监测」「听音频」单选或自由组合；勾选对应方式时动态显示时长要求。'],
    ['总天数与打卡天数', '打卡页 H5 固定，无需后台配 URL；后端读取此处规则后自动向打卡页下发任务类型、天数与时长。']
  ],
  ruleIncentive: [
    ['激励关联到规则下的 SKU', '选中「赠送会员」或「全额退款 + 赠送会员」时，自动带出所有已关联到该规则 ID 的挑战赛 SKU，逐个匹配赠送 SKU。']
  ],
  skuConfig: [
    ['SKU 作为挑战赛媒介', '「是否是挑战赛」选「是」后，由原来的写死 21天/36天 改为下拉关联「挑战赛规则 ID」，支持全屏弹窗与 H5 报名页共用。']
  ],
  skuForm: [
    ['关联挑战赛规则 ID', '标记为挑战赛 SKU 时必选一个来自「挑战赛规则配置」的规则 ID，避免两边天数/规则对不上。']
  ],
  challengeConfig: [
    ['纯 H5 营销/支付载体', '本页已与挑战赛规则解耦，仅维护页面素材、SKU 排列与排序、挽留弹窗及 H5 链接；引用的 SKU 自动带出绑定的规则。'],
    ['上架 / 下架前置拦截', '必须完成「页面编辑」（头图 + 至少 1 个 SKU + 至少 1 个报名按钮）才可点击上架/下架，否则按钮置灰。'],
    ['上架态只读锁定', '当页面处于「已上架」状态时，页面编辑、挽留编辑均支持打开查看，但不可保存；需先下架后才能修改保存。']
  ],
  challengePage: [
    ['SKU 竖排/横排与上下排序', '支持选择 SKU 排列方式（竖排/横排），2 个及以上 SKU 卡片支持「↑ 上移 / ↓ 下移」调整展示顺序与删除。'],
    ['多图详情与按钮背景色', '页面详情支持上传多张图按顺序拼接；按钮背景色支持取色器点选或输入 6 位 HEX 色值双向匹配。']
  ],
  challengeRetain: [
    ['双场景独立配置', '顶部切换「取消挽留」（取消支付触发）与「关闭挽留」（退出页面触发），两套配置字段一致、各自独立保存。'],
    ['单 SKU 免传图规则', 'SKU 配置包含选中图与未选中图；仅配置 1 个 SKU 时允许不上传图片，2 个及以上时需上传区分选中态，且右侧出现删除按钮。']
  ],
  challengeIncentive: [
    ['激励方式联动', '「是否有激励」仅在选中「赠送会员」或「全额退款 + 赠送会员」时，展开「赠送会员SKU列表关联关系」；选「全额退款」或「无激励」时不显示。'],
    ['SKU 赠送关联', '带出该挑战赛在「页面编辑」中填入的 SKU_ID，下方赠送 SKU 默认不选中，需手动从「SKU 配置」表中匹配选择。'],
    ['上架态不可保存', '已上架挑战赛打开激励配置为只读查看态，保存按钮置灰禁用，需先下架再修改。']
  ],
  challengePreview: [
    ['H5 实时预览与挽留模拟', '按当前配置渲染头图、SKU 卡片、页面详情和底部报名按钮（含背景色），可在右侧一键模拟「取消支付」与「退出页面」验证挽留弹窗效果。']
  ],
  adConfig: [
    ['生效模式（全天兜底 vs 定时生效）', '原「合规控制」独立菜单已移除，统一收口到广告配置。每条配置可选「全天兜底」（建议放合规版）或「定时生效」（填生效时间~结束时间）；下发优先级：定时生效 > 全天兜底。'],
    ['四维交集防重叠校验', '保存已上架配置或点击「上架」时，校验「资源位相同 + 平台交集 + 人群交集 + 时间重叠」：定时 vs 定时不可重叠，兜底 vs 兜底同交集最多 1 条，定时 vs 兜底不冲突；草稿/已下架允许先保存。']
  ],
  adConfigForm: [
    ['平台与人群多选交集', '平台（iOS/华为/鸿蒙/安卓其他）与人群（新增/沉默/活跃非会员/会员）支持多选；校验按交集判定，不要求完全相等。'],
    ['生效时间与结束时间', '选「定时生效」时必填 24 小时制生效时间与结束时间（支持跨午夜，如 20:00~08:00）；端点相接（如 08:00~20:00 与 20:00~08:00）不算重叠。'],
    ['保存强校验', '状态为「已上架」时立刻做同级交集防重叠校验，冲突时弹窗点名具体冲突的配置 ID、平台、人群与重叠时段并阻止保存。']
  ],
  orderPopupCompliance: [
    ['列表形式管理（按平台分条）', '改为列表页管理，支持按平台筛选、编辑、删除及点击「＋ 添加」新增配置；每条记录对应一组平台及其合规生效时段。'],
    ['添加配置入口', '点击「＋ 添加」打开配置弹窗，可配置平台（IOS、OPPO、华为、鸿蒙、安卓其他）与合规生效时间，并对照查看服务端只读文案示例。']
  ],
  opcForm: [
    ['新增平台维度（防重校验）', '必选平台：IOS、OPPO、华为、鸿蒙、安卓其他（多选）；保存时校验同一平台不可重复出现在多条配置中。'],
    ['合规时间配置（每天唯一）', '周一至周日每天只能有一条时间数据，已被其他时段占用的星期自动置灰；未配置或非命中时段自动展示激进文案。'],
    ['服务端只读文案示例', '下方「下单弹窗文案示例」仅从服务端取值展示合规/激进两套文案，页面只读、不可编辑修改。'],
    ['保存生效', '保存时校验平台必选且不重复、每条时段至少选 1 天且同一天不重复；允许 0 条时段保存（全天走激进文案）。']
  ],
  obStrategyConfig: [
    ['存量老策略平滑兼容', '现有线上所有老策略的适用目标默认为「不限目标（线上通用版）」，无需迁移或重配，自动作为未配置目标时的线上版继续运行。'],
    ['一个配置管全部目标', '点击「＋ 添加」或「修改」进入配置弹窗，可在同一条 OB 配置下添加多条策略，分别覆盖多个问卷目标。']
  ],
  obConfig: [
    ['平台多选与目标联动（方案一）', '此处勾选的平台决定下方「添加策略」弹窗里展示哪些平台的问卷目标分组；取消勾选平台时自动清理下方策略中关联该平台的目标。备选降级（方案二）：若开发评估多平台分组成本过高，可改为仅单平台/同题库平台才开放目标细分。'],
    ['策略列表与目标总览', '一条 OB 配置内可同时包含「不限目标（线上版）」与多个具体目标的策略，每个目标独立校验流量比例总和 ≤ 100%。']
  ],
  obSubStrategy: [
    ['按平台分组多选目标（方案一）', '支持多选多个目标共用同一套订阅页、挽留页和 AB 实验；底层按 platform:goal_id 存储（不按中文文案匹配），不同平台不串台。已占满 100% 流量的目标自动置灰防重配。'],
    ['三级匹配与实验复用', '服务端先精确匹配「用户平台 + 目标」→ 没配则降级走「不限目标（线上版）」→ 均未命中走系统兜底。原有是否实验、神策 key、二次 OB、1/2 次挽留及支付方式切换 100% 复用。']
  ],
  obView: [
    ['策略只读查看', '展示该 OB 配置下已关联的全部目标策略、流量比例、订阅页 ID 与挽留页 ID。']
  ],
  abTest: [
    ['列表展示多组实验与底部条', '保留原正式/mirror 环境切换与筛选；线上ID、实验ID列同步展示各组占比，广告类型为「全屏」时一并展示联动的底部条ID。'],
    ['新增 / 编辑多组 AB 实验', '点击「＋ 添加」或列表「编辑/复制」，进入新版多实验组配置弹窗。']
  ],
  abTestForm: [
    ['全屏自动联动底部条 ID', '广告类型选「全屏」时，线上ID下方自动出现「底部条线上ID」，后续新增的每个实验组同步出现「底部条实验ID」；切换其他广告类型时自动隐藏。'],
    ['线上组比例（固定显示）', '固定位于「实验状态」上方，手动配置线上组流量占比（0%~100%）。'],
    ['动态添加多组实验（自动等分）', '点击「＋ 添加实验」追加实验1、实验2…并按总组数自动等分 100%（如无实验时加实验1 → 线上50% / 实验1 50%；加实验2 → 34% / 33% / 33%）。'],
    ['总比例 100% 上限锁死', '达到 100% 时各组「＋」按钮置灰、滑块不可继续往大拖动；先调小任意一组释放余量后（总和 < 100%），其他比例条才可继续往大拖动；保存时强校验合计等于 100%。']
  ],
  sleepRecord: [
    ['用户睡眠监测记录', '按 UID 与监测日期查询用户历史睡眠监测记录及监测期间的音频收听明细（内置 100001~100004 四个模拟账号）。']
  ],
  placeholder: [
    ['占位页面', '本页仅演示菜单和页签，暂无配置流程。']
  ]
};

function reviewContext() {
  const page = UI.active;
  const modal = UI.modal;
  if (modal?.type === 'content') {
    if (modal.mode === 'view') return ['contentView'];
    const selected = name => $(`#modal input[name="${name}"]:checked`)?.value;
    const white = selected('m-legacy-type') === '白噪音';
    const branch = white && selected('m-featured') === '是' ? 'featuredForm'
      : selected('m-kind') === '系列课' ? 'series' : white ? 'white' : 'single';
    return [branch, 'contentEdit'];
  }
  if (modal?.type === 'chapter') return ['chapterEdit'];
  if (modal?.type === 'mix') return ['mixEdit'];
  if (modal?.type === 'search') return ['searchEdit'];
  if (modal?.type === 'manualRefund') return ['manualRefundForm'];
  if (modal?.type === 'challengeRule') return ['challengeRule'];
  if (modal?.type === 'challengePage') return ['challengePage'];
  if (modal?.type === 'challengeRetain') return ['challengeRetain'];
  if (modal?.type === 'challengeIncentive') return ['challengeIncentive'];
  if (modal?.type === 'challengePreview') return ['challengePreview'];
  if (modal?.type === 'obConfig') return ['obConfig'];
  if (modal?.type === 'obSubStrategy') return ['obSubStrategy'];
  if (modal?.type === 'obView') return ['obView'];
  if (modal?.type === 'abTestForm') return ['abTestForm'];
  if (modal?.type === 'adConfigForm') return ['adConfigForm'];
  if (modal?.type === 'indRuleForm') return ['indRuleForm'];
  if (modal?.type === 'ruleIncentive') return ['ruleIncentive'];
  if (modal?.type === 'skuForm') return ['skuForm'];
  if (modal?.type === 'opcForm') return ['opcForm'];
  if (modal?._opts.title === '添加白噪音') return ['featuredAdd'];
  if (modal?._opts.title === '删除混音') return ['mixDelete'];
  if (page === 'content' && UI.chapterId) return ['chapters'];
  if (page === 'content' && UI.featuredAudioId) return ['featured'];
  return [PAGES[page].placeholder ? 'placeholder' : page];
}

// 每个节点对应一个页面模块，模块内可以有多条备注。
const reviewAnchors = {
  content: ['.query-card', '.card-title'],
  contentView: ['.modal-head'],
  contentEdit: ['.modal-head'],
  single: ['[data-field="audio"] .label'],
  white: ['[data-field="icon"] .label'],
  series: ['#m-kind-item .label', '#m-kind-item .label'],
  featuredForm: ['[data-field="wnCover"] .label'],
  chapters: ['.card-title', '.card-title'],
  chapterEdit: ['[data-field="chName"] .label'],
  featured: ['.card-title', '.head-actions', '.card-title'],
  featuredAdd: ['[data-field="faId"] .label'],
  mix: ['.card-title', '.card-title'],
  mixEdit: ['[data-field="mixTracks"] .label', '.modal-foot'],
  mixDelete: ['.modal-head'],
  rank: ['.card-title', '.pc-title', '.card-title'],
  search: ['#searchPreviewChips', '.card:has(#searchTbody) .card-title', '#searchPreviewChips'],
  searchEdit: ['[data-field="word"] .label', '#s-start'],
  orderManualRefund: ['.query-card', '.card-title', '.pagination', '.card-foot-note'],
  manualRefundForm: ['[data-field="uid"] .label', '[data-field="refundReason"] .label', '.section-head', '[data-field="mrOrders"] .hint', '.modal-foot'],
  challengeRuleConfig: ['#chgRuleTbody', '#ruleAddBtn'],
  indRuleForm: ['[data-field="irModes"] .label', '[data-field="irDays"] .label'],
  ruleIncentive: ['#ruleIncSave'],
  skuConfig: ['#skuTbody'],
  skuForm: ['[data-field="skuIsChg"] .label'],
  challengeConfig: ['#chgTbody [data-act="chg-copy"]', '#chgTbody [data-act="chg-toggle"]', '#chgTbody [data-act="chg-page"]'],
  challengePage: ['[data-field="pgSkuLayout"] .label', '[data-field="pgColor"] .label'],
  challengeRetain: ['.chg-retain-tabs', '[data-field="rtSkus"] .label'],
  challengeIncentive: ['[data-field="incType"] .label', '[data-field="incGiftMap"] .label', '#chgIncentiveSave'],
  challengePreview: ['.chg-preview-btns'],
  adConfig: ['#adCfgTbody', '#adCfgAddBtn'],
  adConfigForm: ['[data-field="adPlat"] .label', '[data-field="adMode"] .label', '#adCfgSaveBtn'],
  orderPopupCompliance: ['#opcTbody', '#opcAddConfigBtn'],
  opcForm: ['#opc-plat-row .label', '#opc-time-row .label', '#opcSampleCard .cmp-card-title', '#opcSaveBtn'],
  obStrategyConfig: ['#obTbody', '#obAddBtn'],
  obConfig: ['[data-field="ob_platforms"] .label', '#obAddSubBtn'],
  obSubStrategy: ['[data-field="subGoal"] .label', '[data-field="subExp"] .label'],
  obView: ['.ob-sub-table'],
  abTest: ['#abTbody', '#abAddBtn'],
  abTestForm: ['[data-field="abType"] .label', '[data-field="abOnlineRate"] .label', '#abAddExpBtn', '#abSaveBtn'],
  sleepRecord: ['.embed-page'],
  placeholder: ['.page']
};

// 列表中重复的行操作在「操作」列标一次，主要按钮独立标注。
const reviewActions = {
  orderManualRefund: [
    ['mr-search', '查询', '按订单号、用户 ID、执行状态筛选，条件为且关系，查询后回到第 1 页。'],
    ['mr-reset', '重置', '清空订单号与用户 ID，执行状态恢复为默认值「未处理」。'],
    ['mr-add', '新增手动返款', '直接打开空表单，不需要先在退款查询里搜索订单。']
  ],
  manualRefundForm: [
    ['mr-submit', '确认提交', '全部校验通过才提交；任一行失败整单不提交，按钮置灰防重复点击。']
  ],
  challengeConfig: [
    ['chg-search', '搜索', '按标题ID、标题名称、挑战赛状态筛选列表。'],
    ['chg-add', '添加配置', '打开新增挑战赛表单，保存后自动生成 ID 与唯一 challengeCode 拼接 H5 链接。'],
    ['#chgTbody', '预览 / 规则 / 页面 / 挽留 / 上下架', '分别打开手机预览、规则编辑、页面编辑、挽留编辑弹窗，或切换上下架状态。']
  ],
  content: [
    ['content-search', '搜索', '读取当前筛选条件并刷新列表。'],
    ['content-reset', '重置', '清空筛选条件并恢复完整列表。'],
    ['content-add', '添加内容', '打开表单。课程分类、类型和是否精选共同决定所显示的字段。'],
    ['content-refresh', '刷新', '按当前已生效的筛选条件重绘列表，不提交筛选栏里的未应用更改。'],
    ['#contentTbody', '查看 / 编辑 / 复制', '查看按内容类型打开详情或子页面。编辑更新原记录。复制直接新建一个有独立 ID 的副本。']
  ],
  contentEdit: [['content-save', '保存内容', '按当前内容类型校验，成功后写入本次会话并返回。'], ['modal-close', '关闭 / 取消', '关闭弹窗并返回列表或原子页面。']],
  contentView: [['modal-close', '关闭详情', '返回内容列表。']],
  chapters: [['chapter-add', '添加小课', '为当前系列课添加一条小课。'], ['chapter-back', '返回内容配置', '回到课程主列表。'], ['#chapterTbody', '编辑 / 删除', '编辑打开小课表单；删除立即移除该条演示记录。']],
  chapterEdit: [['chapter-save', '保存小课', '校验通过后更新当前系列课的小课列表。'], ['modal-close', '关闭 / 取消', '退出小课表单。']],
  featured: [['fa-add', '添加白噪音', '打开引用音频 ID 表单，已达到 7 条时提示上限。'], ['fa-save', '保存引用', '整体验证条数、重复项和引用资格。'], ['fa-back', '返回内容配置', '退出引用列表。当前原型会保留已经操作过的会话数据。'], ['#faTbody', '上移 / 下移 / 删除', '调整引用顺序或移除引用，原始音频保留。']],
  featuredAdd: [['fa-audio-save', '保存白噪音引用', '校验输入 ID 后追加到当前列表。'], ['modal-close', '关闭 / 取消', '返回引用列表。']],
  mix: [['mix-add', '添加混音', '新建一组空白混音配置。'], ['mix-refresh', '刷新', '以本次会话数据重绘列表。'], ['mix-edit', '编辑', '打开该行混音的配置表单。'], ['mix-del', '删除', '点击该行的「删除」打开确认弹窗。确认后只移除这组混音。']],
  mixEdit: [['mix-track-add', '添加音频 ID', '增加一行空白引用，最多 7 行。'], ['mix-save', '保存混音', '校验通过后新增或更新混音记录。'], ['modal-close', '关闭 / 取消', '放弃弹窗中的编辑。']],
  mixDelete: [['mix-del-confirm', '确认删除混音', '删除当前混音记录。'], ['modal-close', '关闭 / 取消', '保留当前混音。']],
  rank: [['rank-save', '保存榜单', '校验全部位置，通过后保存当前配置。'], ['#rankTbody', '清除', '清空当前位置的 ID 和副标题，预览随之更新。']],
  search: [['search-add', '添加搜索词', '新词条默认启用、无后缀。'], ['#searchTbody', '编辑 / 启用 / 禁用 / 删除', '编辑打开词条表单。启禁用和删除立即刷新本地列表及标签预览。']],
  searchEdit: [['search-save', '保存搜索词', '校验词条、状态与时间，成功后更新列表和预览。'], ['modal-close', '关闭 / 取消', '退出词条表单。']]
};

const reviewColors = ['#234DB6', '#A63E00', '#6637AC', '#00705F', '#AD285B', '#735500', '#126396', '#9E3532'];
let reviewPairs = [];
let selectedReview = null;
let hoveredReview = null;
let focusedReview = null;
let reviewFrameRequest = 0;

function updateReviewScale() {
  const shell = $('.review-shell');
  const product = $('.review-product');
  const width = shell.clientWidth;
  const scale = width ? product.clientWidth / width : 0;
  if (scale > 0) {
    const frame = $('.review-frame');
    frame.style.setProperty('--review-width', width + 'px');
    frame.style.setProperty('--review-height', product.clientHeight / scale + 'px');
    frame.style.setProperty('--review-scale', scale);
  }
  scheduleReviewLinks();
}

function scheduleReviewLinks() {
  if (reviewFrameRequest) return;
  reviewFrameRequest = requestAnimationFrame(() => {
    reviewFrameRequest = 0;
    const shell = $('.review-shell').getBoundingClientRect();
    const product = $('.review-product').getBoundingClientRect();
    const panel = $('#reviewNotes');
    const panelBox = panel.getBoundingClientRect();
    const links = $('#reviewLinks');
    const paths = [];
    const visibleNote = selectedReview || hoveredReview || focusedReview;
    reviewPairs.forEach(({anchor, node, note, color}) => {
      const current = note === visibleNote;
      note.classList.toggle('active', current);
      node.classList.toggle('active', current);
      const box = anchor.getBoundingClientRect();
      const bounds = anchor.closest('.modal-body, #content, #modalOverlay')?.getBoundingClientRect() || product;
      const table = anchor.closest('.table-wrap')?.getBoundingClientRect();
      const compact = anchor.matches('button, a, input');
      // Choose a point inside the painted element, in viewport coordinates after scaling.
      const insetX = Math.min(7, box.width / 2);
      const x = compact || anchor.matches('th') ? box.right - insetX : box.left + insetX;
      const y = box.top + Math.min(box.height / 2, 18);
      const radius = 5;
      node.hidden = panel.hidden || !box.width || !box.height ||
        x - radius < Math.max(product.left, bounds.left, table?.left ?? -Infinity) ||
        x + radius > Math.min(product.right, bounds.right, table?.right ?? Infinity) ||
        y - radius < Math.max(product.top, bounds.top) || y + radius > Math.min(product.bottom, bounds.bottom);
      if (node.hidden) return;
      node.style.left = x - shell.left - node.offsetWidth / 2 + 'px';
      node.style.top = y - shell.top - node.offsetHeight / 2 + 'px';
      if (visibleNote !== note) return;
      const start = node.getBoundingClientRect();
      const end = note.getBoundingClientRect();
      const y2 = end.top + end.height / 2;
      if (y2 < panelBox.top || y2 >= panelBox.bottom) return;
      const x1 = start.left + start.width / 2 - shell.left, y1 = start.top + start.height / 2 - shell.top;
      const x2 = end.left - shell.left, targetY = y2 - shell.top;
      const bend = (product.right - shell.left + x2) / 2;
      const direction = Math.sign(targetY - y1);
      const cornerRadius = Math.min(5, Math.abs(targetY - y1) / 2, x2 - bend, bend - x1);
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.style.setProperty('--note-color', color);
      path.setAttribute('d', [
        `M ${x1} ${y1} H ${bend - cornerRadius}`,
        `Q ${bend} ${y1} ${bend} ${y1 + direction * cornerRadius}`,
        `V ${targetY - direction * cornerRadius}`,
        `Q ${bend} ${targetY} ${bend + cornerRadius} ${targetY} H ${x2}`
      ].join(' '));
      path.classList.toggle('active', node.getAttribute('aria-pressed') === 'true');
      paths.push(path);
    });
    links.replaceChildren(...paths);
  });
}

function renderReviewNotes() {
  const panel = $('#reviewNotes');
  const root = UI.modal ? $('#modal') : $('#content');
  $('#reviewNodes').replaceChildren();
  reviewPairs = [];
  selectedReview = hoveredReview = focusedReview = null;
  const keys = reviewContext();
  const page = PAGES[UI.active].tab;
  const title = $('.modal-title')?.textContent ||
    (keys[0] === 'chapters' ? '系列课内音频配置' : keys[0] === 'featured' ? '精选白噪音音频配置' : page);
  const groups = new Map();
  keys.forEach(key => reviewNotes[key].forEach((entry, i) => {
    const target = $(reviewAnchors[key][i], root) || $('.modal-head, .card-title, .page', root) || root;
    if (!groups.has(target)) groups.set(target, []);
    groups.get(target).push(entry);
  }));
  keys.forEach(key => (reviewActions[key] || []).forEach(([action, heading, body]) => {
    const target = action.startsWith('#') ? $(action, root)?.closest('table')?.querySelector('thead th:last-child')
      : $(`[data-act="${action}"]${action === 'modal-close' ? ':not(.modal-close)' : ''}`, root) ||
        (action === 'modal-close' ? $('.modal-close', root) : null);
    if (!target) return;
    if (!groups.has(target)) groups.set(target, []);
    groups.get(target).push([heading, body]);
  }));
  panel.innerHTML = '<h2>' + esc(title) + ' · 旁注</h2>';
  Array.from(groups).sort(([a], [b]) => a === b ? 0 : a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)
    .forEach(([anchor, entries], i) => {
      const note = document.createElement('section');
      note.className = 'review-note';
      note.tabIndex = 0;
      note.setAttribute('role', 'button');
      note.setAttribute('aria-pressed', 'false');
      note.id = 'reviewNote' + i;
      const color = reviewColors[i % reviewColors.length];
      note.style.setProperty('--note-color', color);
      note.innerHTML = '<h3>' + esc(entries[0][0]) + '</h3>' +
        entries.map(([heading, body], j) => (j ? '<h4>' + esc(heading) + '</h4>' : '') + '<p>' + esc(body) + '</p>').join('');
      panel.append(note);

      const node = document.createElement('button');
      node.type = 'button';
      node.className = 'review-node';
      node.style.setProperty('--note-color', color);
      node.title = '查看备注 · ' + entries[0][0];
      node.setAttribute('aria-label', node.title);
      node.setAttribute('aria-controls', note.id);
      node.setAttribute('aria-pressed', 'false');
      const pair = {anchor, node, note, color};
      function selectReview(fromCard) {
        selectedReview = note;
        hoveredReview = focusedReview = null;
        for (const item of reviewPairs) {
          const selected = item.note === note;
          item.node.setAttribute('aria-pressed', String(selected));
          item.note.setAttribute('aria-pressed', String(selected));
          item.note.classList.toggle('active', selected);
          item.node.classList.toggle('active', selected);
        }
        if (fromCard) {
          pair.anchor.scrollIntoView({block:'nearest', inline:'nearest'});
        } else {
          panel.scrollTo({top: panel.scrollTop + note.getBoundingClientRect().top - panel.getBoundingClientRect().top - 10,
            behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
        }
        scheduleReviewLinks();
      }
      node.addEventListener('click', () => selectReview(false));
      note.addEventListener('click', () => selectReview(true));
      note.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          selectReview(true);
        }
      });
      $('#reviewNodes').append(node);
      for (const item of [node, note]) {
        item.addEventListener('pointerenter', () => { hoveredReview = note; scheduleReviewLinks(); });
        item.addEventListener('pointerleave', () => { hoveredReview = null; scheduleReviewLinks(); });
        item.addEventListener('focus', () => { focusedReview = note; scheduleReviewLinks(); });
        item.addEventListener('blur', () => { focusedReview = null; scheduleReviewLinks(); });
      }
      reviewPairs.push(pair);
      if (anchor.closest('#mixTbody')) {
        // Keep the small inline link clickable, including the area beneath its dot.
        node.style.pointerEvents = 'none';
      }
    });
  panel.insertAdjacentHTML('beforeend', '<p class="review-demo">仅演示 · 保存和删除只影响本次页面会话，重新加载恢复示例数据。</p>');
  panel.scrollTop = 0;
  scheduleReviewLinks();
}

// Repeated row actions share one note. Follow the exact row being inspected.
$('#content').addEventListener('pointerover', event => {
  const link = event.target.closest('#mixTbody a[data-act]');
  if (!link || UI.modal) return;
  const pair = reviewPairs.find(item => item.anchor.dataset.act === link.dataset.act);
  if (!pair) return;
  pair.anchor = link;
  hoveredReview = pair.note;
  scheduleReviewLinks();
});
$('#content').addEventListener('pointerout', event => {
  if (!event.target.closest('#mixTbody a[data-act]')) return;
  hoveredReview = null;
  scheduleReviewLinks();
});

$('#reviewToggle').addEventListener('click', function () {
  const panel = $('#reviewNotes');
  panel.hidden = !panel.hidden;
  this.setAttribute('aria-expanded', String(!panel.hidden));
  this.textContent = panel.hidden ? '查看逻辑' : '收起说明';
  updateReviewScale();
});
const reviewResize = new ResizeObserver(updateReviewScale);
reviewResize.observe($('.review-product'));
const reviewContentChanges = new MutationObserver(scheduleReviewLinks);
reviewContentChanges.observe($('.review-frame'), {subtree:true, childList:true, attributes:true, attributeFilter:['class','hidden','style']});
$('.review-frame').addEventListener('animationend', scheduleReviewLinks);
$('.review-frame').addEventListener('load', scheduleReviewLinks, true);
document.addEventListener('scroll', scheduleReviewLinks, {capture:true, passive:true});
updateReviewScale();
$('#modal').addEventListener('change', function (event) {
  if (!event.target.matches('[name=m-kind], [name=m-legacy-type], [name=m-featured]')) return;
  // 等表单原有监听器完成字段联动后再读取状态。
  queueMicrotask(renderReviewNotes);
});

/* =========================================================
   初始化
   ========================================================= */
window.__PROTO__ = {
  UI: UI,
  get content() { return CONTENT; },
  get search() { return SEARCH; },
  get ranking() { return RANKING; },
  navigate: navigate,
  openContentModal: openContentModal,
  openSearchModal: openSearchModal,

};
renderSidebar();
renderTabs();
renderBreadcrumb();
UI.active = 'content';
renderPage();
})();
