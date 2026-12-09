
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
  { key: 'ops', label: '运营配置', icon: 'megaphone' },
  { key: 'stats', label: '数据统计', icon: 'chart' },
  { key: 'site', label: '站内功能配置', icon: 'gear' },
  { key: 'activity', label: '活动管理', icon: 'gift' },
  { key: 'users', label: '用户管理', icon: 'user' }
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
  orderUnpaid: { tab: '下单未成单用户列表', crumb: ['主页', '订单管理', '下单未成单用户列表'], placeholder: '下单未成单用户列表', note: '沿用现网列表，本期不修改。' }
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
  else slot.innerHTML = placeholderHTML(PAGES[key].placeholder, PAGES[key].note);
  slot.scrollTop = 0;
  if (key === 'content') { if (UI.chapterId) bindChapterPage(); else if (UI.featuredAudioId) bindFeaturedAudioPage(); else bindContentPage(); }
  if (key === 'mix') bindMixPage();
  if (key === 'rank') bindRankPage();
  if (key === 'search') bindSearchPage();
  if (key === 'orderManualRefund') bindManualRefundPage();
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
    uidEl.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(syncUid, 320); });
    uidEl.addEventListener('blur', syncUid);
  }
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
  const rows = UI.modal.rows || [];
  UI.modal.rowErrors = [];
  if (!uid) return mrShowErr('uid', '请输入用户 ID');
  if (!MR_USERS[uid]) return mrShowErr('uid', '用户不存在');
  if (!name) return mrShowErr('alipayName', '请输入支付宝用户名');
  if (!acc) return mrShowErr('alipayAccount', '请输入支付宝账号');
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
    ['订单类型与状态同步', '订单类型、订单状态随订单带出且只读；订单状态取「未提交 / 未处理 / 返款成功」，只有「未提交」可返款，未处理（已在申请中）和返款成功需删除本行；提交后本单订单状态置为「未处理」。'],
    ['金额与合计', '每行默认带出该单可返金额，可修改但不得超过可返上限；合计实时计算，存在非法金额时不允许提交。'],
    ['提交结果', '按钮置灰防重复提交；成功只提示已进入「手退款审核」，执行状态为未处理。关闭弹窗时若已填写内容会二次确认。']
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
  manualRefundForm: ['[data-field="uid"] .label', '.section-head', '[data-field="mrOrders"] .hint', '.modal-foot'],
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
      const y = box.top + Math.min(7, box.height / 2);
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
