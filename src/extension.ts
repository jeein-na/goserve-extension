import * as vscode from 'vscode';
import { SidebarProvider } from './SidebarProvider';

export function activate(context: vscode.ExtensionContext) {
  const sidebarProvider = new SidebarProvider(context.extensionUri, context);

  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider('goserve.sidebar', sidebarProvider)
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('goserve.openDashboard', () => {
      const panel = vscode.window.createWebviewPanel(
        'goserveDashboard',
        'GoServe - Mission Trip Planner',
        vscode.ViewColumn.One,
        { enableScripts: true, retainContextWhenHidden: true }
      );
      const updateWebview = () => {
        panel.webview.html = getFullDashboardHtml(panel.webview, context);
      };
      updateWebview();
      panel.webview.onDidReceiveMessage((msg) => {
        handleMessage(msg, context);
        if (msg.command === 'changeLanguage') {
          updateWebview();
        }
      });
    })
  );
}

function handleMessage(msg: any, context: vscode.ExtensionContext) {
  const state = loadState(context);

  switch (msg.command) {
    case 'toggleSong':
      const song = state.songs.find((s: any) => s.id === msg.id);
      if (song) {
        const statuses = ['not-started', 'practicing', 'learned'];
        const idx = statuses.indexOf(song.status);
        song.status = statuses[(idx + 1) % statuses.length];
      }
      break;
    case 'togglePhrase':
      const phrase = state.phrases.find((p: any) => p.id === msg.id);
      if (phrase) phrase.mastered = !phrase.mastered;
      break;
    case 'addSong':
      state.songs.push({ id: Date.now(), title: msg.title, subtitle: msg.subtitle, status: 'not-started' });
      break;
    case 'addPhrase':
      state.phrases.push({ id: Date.now(), original: msg.original, translation: msg.translation, category: msg.category, mastered: false });
      break;
    case 'deleteSong':
      state.songs = state.songs.filter((s: any) => s.id !== msg.id);
      break;
    case 'deletePhrase':
      state.phrases = state.phrases.filter((p: any) => p.id !== msg.id);
      break;
    case 'updateTrip':
      Object.assign(state.trip, msg.data);
      break;
    case 'changeLanguage':
      state.uiLanguage = msg.language;
      break;
  }

  saveState(context, state);
}

function loadState(context: vscode.ExtensionContext): any {
  return context.globalState.get('goserveState', getDefaultState());
}

function saveState(context: vscode.ExtensionContext, state: any) {
  context.globalState.update('goserveState', state);
}

function getDefaultState() {
  return {
    uiLanguage: 'en',
    trip: {
      name: 'Dominican Mission',
      country: 'Dominican Republic',
      language: 'Haitian Creole',
      date: '2026-08-01',
      duration: 7,
      teamSize: 12
    },
    songs: [
      { id: 1, title: 'Reckless Love', subtitle: 'Haitian Creole · Key of G', status: 'learned' },
      { id: 2, title: 'Waymaker', subtitle: 'Haitian Creole · Key of D', status: 'learned' },
      { id: 3, title: 'Dirèk Kè Dènye', subtitle: 'Original Creole · Key of E', status: 'practicing' },
      { id: 4, title: 'Alèluya', subtitle: 'Haitian Creole · Key of A', status: 'not-started' },
      { id: 5, title: 'Okéan (Océans)', subtitle: 'Haitian Creole · Key of D', status: 'practicing' },
      { id: 6, title: 'Bondye Se Gwo', subtitle: 'Ki Gwo Dieu · Key of C', status: 'learned' },
      { id: 7, title: 'Papa Bon Papa', subtitle: 'Bon Papa Pa · Key of A', status: 'not-started' },
      { id: 8, title: 'Ki Bèl Non', subtitle: 'Creole Version · Key of D', status: 'learned' }
    ],
    phrases: [
      { id: 10, original: 'Bonjou, koman ou yé?', translation: 'Hello, how are you?', category: 'common', mastered: true },
      { id: 11, original: 'Charmed', translation: 'Nice to meet you', category: 'common', mastered: true },
      { id: 12, original: 'Mèsi pou èd ou', translation: 'Thank you for your help', category: 'common', mastered: false },
      { id: 13, original: 'Kote egliz la?', translation: 'Where is the church?', category: 'common', mastered: true },
      { id: 14, original: 'Mwen bezwen dlo, tanpri', translation: 'I need water, please', category: 'common', mastered: false },
      { id: 15, original: 'Èske mwen ka priye pou ou?', translation: 'Can I pray for you?', category: 'evangelism', mastered: true },
      { id: 16, original: 'Dieu renmen ou', translation: 'God loves you', category: 'evangelism', mastered: true },
      { id: 17, original: 'Jezi mouri pou pechè ou', translation: 'Jesus died for your sins', category: 'evangelism', mastered: false },
      { id: 18, original: 'Èske ou konnen Jezi?', translation: 'Do you know Jesus?', category: 'evangelism', mastered: false },
      { id: 19, original: 'Dieu gen yon plan pou lavi ou', translation: 'God has a plan for your life', category: 'evangelism', mastered: true },
      { id: 20, original: 'Èske ou vle aksepte Kri?', translation: 'Would you like to accept Christ?', category: 'evangelism', mastered: false },
      { id: 21, original: 'Bib la di...', translation: 'The Bible says...', category: 'evangelism', mastered: false }
    ],
    schedule: [
      { time: '6:30 AM', activity: 'Team devotional & prayer' },
      { time: '8:00 AM', activity: 'VBS at local church' },
      { time: '12:00 PM', activity: 'Lunch & fellowship' },
      { time: '2:00 PM', activity: 'Community outreach' },
      { time: '6:30 PM', activity: 'Worship night & evangelism' },
      { time: '9:00 PM', activity: 'Team debrief & rest' }
    ],
    evangelism: [
      { icon: 'book', title: 'Gospel presentation', desc: '4 spiritual laws · Haitian Creole' },
      { icon: 'comment', title: 'Testimony scripts', desc: '3-min personal testimony guide' },
      { icon: 'bible', title: 'Key Bible verses', desc: 'John 3:16, Rom 10:9 + 12 more' },
      { icon: 'heart', title: 'Prayer guide', desc: 'Intercession prompts for the team' }
    ],
    packing: [
      { item: 'Passport', checked: true },
      { item: 'Bible (Haitian Creole)', checked: true },
      { item: 'Sunscreen', checked: false },
      { item: 'Water bottle', checked: false },
      { item: 'First aid kit', checked: true },
      { item: 'Worship instruments', checked: false }
    ]
  };
}

function getTranslations(lang: string) {
  const translations: any = {
    en: {
      dashboard: 'Dashboard',
      tripDetails: 'Trip details',
      worshipSongs: 'Worship songs',
      phrases: 'Phrases',
      evangelism: 'Evangelism',
      packing: 'Packing list',
      nextMission: 'Next mission',
      daysUntilTrip: 'Days until trip',
      teamMembers: 'Team members',
      viewAll: 'View all →',
      evangelismToolkit: 'Evangelism toolkit',
      dailySchedule: 'Daily schedule',
      tripName: 'Trip name',
      country: 'Country',
      language: 'Language',
      startDate: 'Start date',
      duration: 'Duration',
      days: 'days',
      teamSize: 'Team size',
      members: 'members',
      addSong: 'Add song',
      addPhrase: 'Add phrase',
      addItem: 'Add item',
      songTitle: 'Song title',
      details: 'Details',
      phraseOriginal: 'Phrase (in target language)',
      translation: 'Translation',
      category: 'Category',
      common: 'Common',
      evangelismCategory: 'Evangelism',
      cancel: 'Cancel',
      all: 'All',
      keyPhrases: 'Key phrases',
      evangelismPhrases: 'Evangelism phrases'
    },
    ko: {
      dashboard: '대시보드',
      tripDetails: '여행 세부 정보',
      worshipSongs: '찬양곡',
      phrases: '구절',
      evangelism: '전도',
      packing: '짐 싸기',
      upcomingTrip: '예정된 여행',
      daysUntilTrip: '여행까지의 날짜',
      teamMembers: '팀 멤버',
      viewAll: '모두 보기 →',
      evangelismToolkit: '전도 도구',
      dailySchedule: '일일 일정',
      tripName: '여행 이름',
      country: '국가',
      language: '언어',
      startDate: '시작 날짜',
      duration: '기간',
      days: '일',
      teamSize: '팀 크기',
      members: '명',
      addSong: '노래 추가',
      addPhrase: '구절 추가',
      addItem: '항목 추가',
      songTitle: '곡 제목',
      details: '세부 정보',
      phraseOriginal: '구절 (대상 언어)',
      translation: '번역',
      category: '카테고리',
      common: '일반',
      evangelismCategory: '전도',
      cancel: '취소',
      all: '모두',
      keyPhrases: '주요 구절',
      evangelismPhrases: '전도 구절'
    }
  };
  return translations[lang] || translations['en'];
}

function getFullDashboardHtml(webview: vscode.Webview, context: vscode.ExtensionContext): string {
  const state = loadState(context);
  const s = state;
  const lang = state.uiLanguage || 'en';
  const t = getTranslations(lang);
  const tripDate = new Date(s.trip.date);
  const now = new Date();
  const daysUntil = Math.max(0, Math.ceil((tripDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
  const songsLearned = s.songs.filter((x: any) => x.status === 'learned').length;
  const phrasesMastered = s.phrases.filter((x: any) => x.mastered).length;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<style>
  :root {
    --bg: var(--vscode-editor-background);
    --fg: var(--vscode-editor-foreground);
    --muted: var(--vscode-descriptionForeground);
    --border: var(--vscode-widget-border, rgba(128,128,128,0.2));
    --card-bg: var(--vscode-editorWidget-background, var(--vscode-sideBar-background));
    --input-bg: var(--vscode-input-background);
    --input-border: var(--vscode-input-border, rgba(128,128,128,0.3));
    --btn-bg: var(--vscode-button-background);
    --btn-fg: var(--vscode-button-foreground);
    --btn-hover: var(--vscode-button-hoverBackground);
    --badge-green-bg: rgba(40,167,69,0.15);
    --badge-green-fg: #28a745;
    --badge-yellow-bg: rgba(255,193,7,0.15);
    --badge-yellow-fg: #e6a817;
    --badge-gray-bg: rgba(128,128,128,0.12);
    --badge-gray-fg: var(--muted);
    --badge-blue-bg: rgba(0,120,212,0.12);
    --badge-blue-fg: var(--vscode-textLink-foreground, #0078d4);
    --badge-pink-bg: rgba(212,83,126,0.12);
    --badge-pink-fg: #d4537e;
    --accent: var(--vscode-textLink-foreground, #0078d4);
    --radius: 8px;
    --radius-lg: 12px;
  }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: var(--vscode-font-family, system-ui, sans-serif); background: var(--bg); color: var(--fg); line-height: 1.5; }

  .app { display: flex; min-height: 100vh; }

  .sidebar {
    width: 220px; background: var(--card-bg); border-right: 1px solid var(--border);
    padding: 20px 0; display: flex; flex-direction: column; position: fixed; top: 0; left: 0; bottom: 0;
  }
  .sidebar-brand { padding: 0 20px; margin-bottom: 24px; display: flex; align-items: center; gap: 10px; }
  .sidebar-brand-icon {
    width: 34px; height: 34px; border-radius: var(--radius); background: var(--badge-blue-bg);
    display: flex; align-items: center; justify-content: center; font-size: 18px; color: var(--badge-blue-fg);
  }
  .sidebar-brand span { font-weight: 600; font-size: 17px; }

  .nav { padding: 0 10px; flex: 1; }
  .nav-item {
    padding: 9px 14px; border-radius: var(--radius); font-size: 13px; cursor: pointer;
    display: flex; align-items: center; gap: 10px; color: var(--muted); transition: all 0.15s;
  }
  .nav-item:hover { background: rgba(128,128,128,0.08); color: var(--fg); }
  .nav-item.active { background: var(--badge-blue-bg); color: var(--badge-blue-fg); font-weight: 500; }
  .nav-item svg { width: 18px; height: 18px; stroke: currentColor; fill: none; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; flex-shrink: 0; }

  .main { flex: 1; margin-left: 220px; padding: 28px 32px; max-width: 900px; }

  .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
  .header-sub { font-size: 13px; color: var(--muted); margin-bottom: 2px; }
  .header h1 { font-size: 24px; font-weight: 600; }
  .header-actions { display: flex; gap: 8px; }

  .btn {
    padding: 7px 16px; border-radius: var(--radius); font-size: 13px; cursor: pointer;
    border: 1px solid var(--border); background: transparent; color: var(--fg); font-family: inherit;
    display: inline-flex; align-items: center; gap: 6px; transition: all 0.15s;
  }
  .btn:hover { background: rgba(128,128,128,0.1); }
  .btn-primary { background: var(--btn-bg); color: var(--btn-fg); border-color: var(--btn-bg); }
  .btn-primary:hover { background: var(--btn-hover); }
  .btn-sm { padding: 4px 10px; font-size: 12px; }
  .btn-danger { color: #e24b4a; border-color: rgba(226,75,74,0.3); }
  .btn-danger:hover { background: rgba(226,75,74,0.1); }

  .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 24px; }
  .stat {
    background: var(--card-bg); border-radius: var(--radius); padding: 16px;
    border: 1px solid var(--border);
  }
  .stat-label { font-size: 12px; color: var(--muted); margin-bottom: 4px; }
  .stat-value { font-size: 24px; font-weight: 600; }

  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }

  .card {
    background: var(--card-bg); border: 1px solid var(--border); border-radius: var(--radius-lg);
    padding: 16px 20px;
  }
  .card-header {
    display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;
  }
  .card-title {
    font-size: 14px; font-weight: 600; display: flex; align-items: center; gap: 8px;
  }
  .card-title svg { width: 18px; height: 18px; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; fill: none; }
  .card-link { font-size: 12px; color: var(--muted); cursor: pointer; }
  .card-link:hover { color: var(--fg); }

  .list-item {
    display: flex; align-items: center; justify-content: space-between; padding: 10px 12px;
    background: rgba(128,128,128,0.05); border-radius: var(--radius); margin-bottom: 6px;
    transition: background 0.15s;
  }
  .list-item:hover { background: rgba(128,128,128,0.1); }
  .list-item:last-child { margin-bottom: 0; }
  .list-item-title { font-size: 13px; font-weight: 500; }
  .list-item-sub { font-size: 11px; color: var(--muted); margin-top: 1px; }

  .badge {
    font-size: 11px; padding: 2px 10px; border-radius: var(--radius); font-weight: 500; cursor: pointer;
    border: none; font-family: inherit; transition: all 0.15s;
  }
  .badge-green { background: var(--badge-green-bg); color: var(--badge-green-fg); }
  .badge-yellow { background: var(--badge-yellow-bg); color: var(--badge-yellow-fg); }
  .badge-gray { background: var(--badge-gray-bg); color: var(--badge-gray-fg); }
  .badge-blue { background: var(--badge-blue-bg); color: var(--badge-blue-fg); }
  .badge-pink { background: var(--badge-pink-bg); color: var(--badge-pink-fg); }

  .phrase-original { font-size: 13px; font-weight: 500; }
  .phrase-translation { font-size: 11px; color: var(--muted); margin-top: 2px; }
  .phrase-actions { display: flex; align-items: center; gap: 6px; }

  .filter-tabs { display: flex; gap: 4px; }
  .filter-tab {
    font-size: 11px; padding: 3px 10px; border-radius: var(--radius); cursor: pointer;
    border: 1px solid var(--border); background: transparent; color: var(--muted);
    font-family: inherit; transition: all 0.15s;
  }
  .filter-tab.active { background: var(--badge-blue-bg); color: var(--badge-blue-fg); border-color: transparent; }

  .toolkit-item {
    display: flex; align-items: center; gap: 12px; padding: 12px;
    background: rgba(128,128,128,0.05); border-radius: var(--radius); margin-bottom: 6px;
  }
  .toolkit-icon {
    width: 36px; height: 36px; border-radius: var(--radius); background: var(--badge-pink-bg);
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .toolkit-icon svg { width: 18px; height: 18px; stroke: var(--badge-pink-fg); fill: none; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }

  .schedule-item {
    display: flex; align-items: center; gap: 12px; padding: 8px 0;
    border-bottom: 1px solid rgba(128,128,128,0.1);
  }
  .schedule-item:last-child { border-bottom: none; }
  .schedule-time { font-size: 12px; color: var(--muted); min-width: 64px; }
  .schedule-activity { font-size: 13px; }

  .check-item {
    display: flex; align-items: center; gap: 10px; padding: 6px 0; font-size: 13px;
  }
  .check-item input[type="checkbox"] { accent-color: var(--accent); }
  .check-item.checked span { text-decoration: line-through; color: var(--muted); }

  .modal-overlay {
    display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 100;
    align-items: center; justify-content: center;
  }
  .modal-overlay.show { display: flex; }
  .modal {
    background: var(--card-bg); border-radius: var(--radius-lg); padding: 24px;
    width: 400px; max-width: 90vw; border: 1px solid var(--border);
  }
  .modal h3 { font-size: 16px; font-weight: 600; margin-bottom: 16px; }
  .modal label { display: block; font-size: 12px; color: var(--muted); margin-bottom: 4px; margin-top: 12px; }
  .modal label:first-of-type { margin-top: 0; }
  .modal input, .modal select {
    width: 100%; padding: 8px 12px; border-radius: var(--radius); border: 1px solid var(--input-border);
    background: var(--input-bg); color: var(--fg); font-family: inherit; font-size: 13px;
  }
  .modal-actions { display: flex; gap: 8px; justify-content: flex-end; margin-top: 20px; }

  .section { display: none; }
  .section.active { display: block; }

  .delete-btn {
    background: none; border: none; color: var(--muted); cursor: pointer; padding: 2px 6px;
    font-size: 14px; border-radius: 4px; opacity: 0; transition: all 0.15s;
  }
  .list-item:hover .delete-btn { opacity: 1; }
  .delete-btn:hover { color: #e24b4a; background: rgba(226,75,74,0.1); }

  .progress-bar {
    height: 4px; background: rgba(128,128,128,0.15); border-radius: 2px; margin-top: 8px; overflow: hidden;
  }
  .progress-fill { height: 100%; border-radius: 2px; background: var(--badge-green-fg); transition: width 0.3s; }
</style>
</head>
<body>
<div class="app">
  <div class="sidebar">
    <div class="sidebar-brand">
      <div class="sidebar-brand-icon">
        <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 12h5a2 2 0 0 1 0 4h-15l-3 -6h3l2 2h3l-2 -7h3z"/></svg>
      </div>
      <span>GoServe</span>
    </div>
    <div class="nav">
      <div class="nav-item active" data-section="dashboard">
        <svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
        ${t.dashboard}
      </div>
      <div class="nav-item" data-section="trip">
        <svg viewBox="0 0 24 24"><path d="M12 18.5l-3 -1.5l-6 3v-13l6 -3l6 3l6 -3v7.5"/><path d="M9 4v13"/><path d="M15 7v5.5"/><circle cx="18.5" cy="18.5" r="3.5"/></svg>
        ${t.tripDetails}
      </div>

      <div class="nav-item" data-section="songs">
        <svg viewBox="0 0 24 24"><circle cx="6" cy="17" r="3"/><circle cx="16" cy="17" r="3"/><polyline points="9 17 9 4 19 4 19 17"/><line x1="9" y1="8" x2="19" y2="8"/></svg>
        ${t.worshipSongs}
      </div>
      <div class="nav-item" data-section="phrases">
        <svg viewBox="0 0 24 24"><path d="M4 5h7"/><path d="M9 3v2c0 4.418-2.239 8-5 8"/><path d="M5 9c0 2.144 2.952 3.908 6.7 4"/><path d="M12 20l4-9 4 9"/><path d="M19.1 18h-6.2"/></svg>
        ${t.phrases}
      </div>
      <div class="nav-item" data-section="evangelism">
        <svg viewBox="0 0 24 24"><path d="M19.5 13.572l-7.5 7.428l-7.5-7.428a5 5 0 1 1 7.5-6.566a5 5 0 1 1 7.5 6.572"/></svg>
        ${t.evangelism}
      </div>
      <div class="nav-item" data-section="packing">
        <svg viewBox="0 0 24 24"><path d="M3.5 5.5l1.5 1.5l2.5-2.5"/><path d="M3.5 11.5l1.5 1.5l2.5-2.5"/><path d="M3.5 17.5l1.5 1.5l2.5-2.5"/><line x1="11" y1="6" x2="20" y2="6"/><line x1="11" y1="12" x2="20" y2="12"/><line x1="11" y1="18" x2="20" y2="18"/></svg>
        ${t.packing}
      </div>

    </div>
  </div>

  <div class="main">
    <!-- DASHBOARD -->
    <div class="section active" id="section-dashboard">
      <div class="header">
        <div>
          <div class="header-sub">${s.trip.country}</div>
          <h1>${s.trip.name}</h1>
        </div>
        <div class="header-actions">          <select id=\"languageToggle\" style=\"padding:7px 12px;border-radius:8px;border:1px solid var(--border);background:transparent;color:var(--fg);font-family:inherit;font-size:13px;cursor:pointer\" onchange=\"changeLanguage(this.value)\">
            <option value=\"en\">English</option>
            <option value=\"ko\">한국어</option>
          </select>          <button class=\"btn\" onclick=\"showModal('addSong')\">
            <svg width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"2\" stroke-linecap=\"round\"><line x1=\"12\" y1=\"5\" x2=\"12\" y2=\"19\"/><line x1=\"5\" y1=\"12\" x2=\"19\" y2=\"12\"/></svg>
            ${t.addItem}
          </button>
        </div>
      </div>

      <div class="stats">
        <div class="stat">
          <div class="stat-label">${t.daysUntilTrip}</div>
          <div class="stat-value">${daysUntil}</div>
        </div>
        <div class="stat">
          <div class="stat-label">${t.teamMembers}</div>
          <div class="stat-value">${s.trip.teamSize}</div>
        </div>
        <!-- Songs learned and Phrases mastered removed from main dashboard -->
      </div>

      <div class="grid">
        <div class="card">
          <div class="card-header">
            <div class="card-title">
              <svg viewBox="0 0 24 24" stroke="#7F77DD"><circle cx="6" cy="17" r="3"/><circle cx="16" cy="17" r="3"/><polyline points="9 17 9 4 19 4 19 17"/><line x1="9" y1="8" x2="19" y2="8"/></svg>
              ${t.worshipSongs}
            </div>
            <span class="card-link" onclick="navigateTo('songs')">${t.viewAll}</span>
          </div>
          ${s.songs.slice(0, 4).map((song: any) => `
            <div class="list-item">
              <div>
                <div class="list-item-title">${song.title}</div>
                <div class="list-item-sub">${song.subtitle}</div>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="card">
          <div class="card-header">
            <div class="card-title">
              <svg viewBox="0 0 24 24" stroke="#1D9E75"><path d="M4 5h7"/><path d="M9 3v2c0 4.418-2.239 8-5 8"/><path d="M5 9c0 2.144 2.952 3.908 6.7 4"/><path d="M12 20l4-9 4 9"/><path d="M19.1 18h-6.2"/></svg>
              ${t.keyPhrases}
            </div>
            <span class="card-link" onclick="navigateTo('phrases')">${t.viewAll}</span>
          </div>
          ${s.phrases.slice(0, 4).map((p: any) => `
            <div class="list-item">
              <div>
                <div class="phrase-original">${p.original}</div>
                <div class="phrase-translation">${p.translation}</div>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="card">
          <div class="card-header">
            <div class="card-title">
              <svg viewBox="0 0 24 24" stroke="#D4537E"><path d="M19.5 13.572l-7.5 7.428l-7.5-7.428a5 5 0 1 1 7.5-6.566a5 5 0 1 1 7.5 6.572"/></svg>
              Evangelism toolkit
            </div>
          </div>
          ${s.evangelism.map((e: any) => `
            <div class="toolkit-item">
              <div class="toolkit-icon">
                <svg viewBox="0 0 24 24"><path d="${e.icon === 'book' ? 'M3 19a9 9 0 0 1 9-9a9 9 0 0 1 9 9M3 19h18M12 10V3M8 6l4-3l4 3' : e.icon === 'comment' ? 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' : e.icon === 'bible' ? 'M3 19a9 9 0 0 1 9-9a9 9 0 0 1 9 9M3 19h18M12 10V3' : 'M19.5 13.572l-7.5 7.428l-7.5-7.428a5 5 0 1 1 7.5-6.566a5 5 0 1 1 7.5 6.572'}"/></svg>
              </div>
              <div>
                <div class="list-item-title">${e.title}</div>
                <div class="list-item-sub">${e.desc}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>

    <!-- SONGS SECTION -->
    <div class="section" id="section-songs">
      <div class="header">
        <h1>${t.worshipSongs}</h1>
        <button class="btn btn-primary" onclick="showModal('addSong')">
          <svg width="14" height="14" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          ${t.addSong}
        </button>
      </div>
      <div style="margin-bottom:12px;font-size:13px;color:var(--muted)">${songsLearned} of ${s.songs.length} songs learned</div>
      <div class="progress-bar" style="margin-bottom:20px"><div class="progress-fill" style="width:${s.songs.length ? Math.round(songsLearned/s.songs.length*100) : 0}%"></div></div>
      ${s.songs.map((song: any) => `
        <div class="list-item">
          <div>
            <div class="list-item-title">${song.title}</div>
            <div class="list-item-sub">${song.subtitle}</div>
          </div>
          <button class="delete-btn" onclick="deleteSong(${song.id})">×</button>
        </div>
      `).join('')}
    </div>

    <!-- PHRASES SECTION -->
    <div class="section" id="section-phrases">
      <div class="header">
        <h1>${t.keyPhrases}</h1>
        <button class="btn btn-primary" onclick="showModal('addPhrase')">
          <svg width="14" height="14" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          ${t.addPhrase}
        </button>
      </div>
      <div class="filter-tabs" style="margin-bottom:16px">
        <button class="filter-tab active" onclick="filterPhrases('all',this)">${t.all}</button>
        <button class="filter-tab" onclick="filterPhrases('common',this)">${t.common}</button>
        <button class="filter-tab" onclick="filterPhrases('evangelism',this)">${t.evangelismCategory}</button>
      </div>
      <div id="phrases-list">
      ${s.phrases.map((p: any) => `
        <div class="list-item phrase-item" data-category="${p.category}">
          <div>
            <div class="phrase-original">${p.original}</div>
            <div class="phrase-translation">${p.translation}</div>
            <span class="badge badge-${p.category === 'evangelism' ? 'pink' : 'blue'}" style="margin-top:4px;cursor:default;font-size:10px">${p.category}</span>
          </div>
          <button class="delete-btn" onclick="deletePhrase(${p.id})">×</button>
        </div>
      `).join('')}
      </div>
    </div>

    <!-- EVANGELISM SECTION -->
    <div class="section" id="section-evangelism">
      <div class="header"><h1>${t.evangelismPhrases}</h1></div>
      ${s.phrases.filter((p: any) => p.category === 'evangelism').map((p: any) => `
        <div class="list-item">
          <div>
            <div class="phrase-original">${p.original}</div>
            <div class="phrase-translation">${p.translation}</div>
          </div>
          <div style="display:flex;align-items:center;gap:6px">
            <button class="badge badge-${p.mastered ? 'green' : 'gray'}" onclick="togglePhrase(${p.id})">${p.mastered ? 'Mastered' : 'Learning'}</button>
            <button class="delete-btn" onclick="deletePhrase(${p.id})">×</button>
          </div>
        </div>
      `).join('')}
    </div>

    <!-- TRIP SECTION -->
    <div class="section" id="section-trip">
      <div class="header"><h1>${t.tripDetails}</h1></div>
      <div class="card" style="max-width:480px;margin-bottom:24px">
        <div style="display:grid;gap:16px">
          <div><div style="font-size:12px;color:var(--muted);margin-bottom:4px">${t.tripName}</div><div style="font-size:15px;font-weight:500">${s.trip.name}</div></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
            <div><div style="font-size:12px;color:var(--muted);margin-bottom:4px">${t.country}</div><div style="font-size:15px">${s.trip.country}</div></div>
            <div><div style="font-size:12px;color:var(--muted);margin-bottom:4px">${t.language}</div><div style="font-size:15px">${s.trip.language}</div></div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
            <div><div style="font-size:12px;color:var(--muted);margin-bottom:4px">${t.startDate}</div><div style="font-size:15px">${s.trip.date}</div></div>
            <div><div style="font-size:12px;color:var(--muted);margin-bottom:4px">${t.duration}</div><div style="font-size:15px">${s.trip.duration} ${t.days}</div></div>
          </div>
          <div><div style="font-size:12px;color:var(--muted);margin-bottom:4px">${t.teamSize}</div><div style="font-size:15px">${s.trip.teamSize} ${t.members}</div></div>
        </div>
      </div>

      <h2 style="font-size:16px;font-weight:600;margin:24px 0 12px">${t.dailySchedule}</h2>
      <div class="card">
        <div style="display:grid;gap:0">
          ${s.schedule.map((item: any) => `
            <div class="schedule-item">
              <span class="schedule-time">${item.time}</span>
              <span class="schedule-activity">${item.activity}</span>
            </div>
          `).join('')}
        </div>
      </div>
    </div>

    <!-- PACKING SECTION -->
    <div class="section" id="section-packing">
      <div class="header"><h1>${t.packing}</h1></div>
      <div class="card" style="max-width:480px">
        ${s.packing.map((item: any, i: number) => `
          <div class="check-item ${item.checked ? 'checked' : ''}">
            <input type="checkbox" ${item.checked ? 'checked' : ''} onchange="this.parentElement.classList.toggle('checked')"/>
            <span>${item.item}</span>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- BUDGET SECTION -->
    <div class="section" id="section-budget">
      <div class="header"><h1>Budget</h1></div>
      <div class="stats" style="grid-template-columns:repeat(3,1fr)">
        <div class="stat"><div class="stat-label">Total budget</div><div class="stat-value">$8,400</div></div>
        <div class="stat"><div class="stat-label">Spent</div><div class="stat-value">$3,250</div></div>
        <div class="stat"><div class="stat-label">Remaining</div><div class="stat-value" style="color:var(--badge-green-fg)">$5,150</div></div>
      </div>
    </div>
  </div>
</div>

<!-- ADD SONG MODAL -->
<div class="modal-overlay" id="modal-addSong">
  <div class="modal">
    <h3>${t.addSong}</h3>
    <label>${t.songTitle}</label>
    <input id="songTitle" placeholder="e.g. Amazing Grace" />
    <label>${t.details}</label>
    <input id="songSubtitle" placeholder="e.g. Haitian Creole · Key of G" />
    <div class="modal-actions">
      <button class="btn" onclick="hideModal('addSong')">${t.cancel}</button>
      <button class="btn btn-primary" onclick="addSong()">${t.addSong}</button>
    </div>
  </div>
</div>

<!-- ADD PHRASE MODAL -->
<div class="modal-overlay" id="modal-addPhrase">
  <div class="modal">
    <h3>${t.addPhrase}</h3>
    <label>${t.phraseOriginal}</label>
    <input id="phraseOriginal" placeholder="e.g. Bonjou" />
    <label>${t.translation}</label>
    <input id="phraseTranslation" placeholder="e.g. Hello" />
    <label>${t.category}</label>
    <select id="phraseCategory">
      <option value="common">${t.common}</option>
      <option value="evangelism">${t.evangelismCategory}</option>
    </select>
    <div class="modal-actions">
      <button class="btn" onclick="hideModal('addPhrase')">${t.cancel}</button>
      <button class="btn btn-primary" onclick="addPhrase()">${t.addPhrase}</button>
    </div>
  </div>
</div>

<script>
  const vscode = acquireVsCodeApi();

  function navigateTo(section) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.getElementById('section-' + section).classList.add('active');
    document.querySelector('[data-section="' + section + '"]').classList.add('active');
  }

  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => navigateTo(item.dataset.section));
  });

  function toggleSong(id) {
    vscode.postMessage({ command: 'toggleSong', id });
    const btn = event.target;
    const states = [['Not started','badge-gray'],['Practicing','badge-yellow'],['Learned','badge-green']];
    const current = states.findIndex(s => btn.textContent.trim() === s[0]);
    const next = states[(current + 1) % 3];
    btn.textContent = next[0];
    btn.className = 'badge ' + next[1];
  }

  function togglePhrase(id) {
    vscode.postMessage({ command: 'togglePhrase', id });
    const btn = event.target;
    if (btn.textContent.trim() === 'Mastered') {
      btn.textContent = 'Learning'; btn.className = 'badge badge-gray';
    } else {
      btn.textContent = 'Mastered'; btn.className = 'badge badge-green';
    }
  }

  function showModal(name) { document.getElementById('modal-' + name).classList.add('show'); }
  function hideModal(name) { document.getElementById('modal-' + name).classList.remove('show'); }

  function addSong() {
    const title = document.getElementById('songTitle').value.trim();
    const subtitle = document.getElementById('songSubtitle').value.trim();
    if (!title) return;
    vscode.postMessage({ command: 'addSong', title, subtitle: subtitle || 'Custom song' });
    hideModal('addSong');
    document.getElementById('songTitle').value = '';
    document.getElementById('songSubtitle').value = '';
  }

  function addPhrase() {
    const original = document.getElementById('phraseOriginal').value.trim();
    const translation = document.getElementById('phraseTranslation').value.trim();
    const category = document.getElementById('phraseCategory').value;
    if (!original || !translation) return;
    vscode.postMessage({ command: 'addPhrase', original, translation, category });
    hideModal('addPhrase');
    document.getElementById('phraseOriginal').value = '';
    document.getElementById('phraseTranslation').value = '';
  }

  function deleteSong(id) { vscode.postMessage({ command: 'deleteSong', id }); event.target.closest('.list-item').remove(); }
  function deletePhrase(id) { vscode.postMessage({ command: 'deletePhrase', id }); event.target.closest('.list-item').remove(); }

  function filterPhrases(category, btn) {
    document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.phrase-item').forEach(item => {
      item.style.display = (category === 'all' || item.dataset.category === category) ? '' : 'none';
    });
  }

  function changeLanguage(lang) {
    vscode.postMessage({ command: 'changeLanguage', language: lang });
    // Language change would typically reload or update UI
  }

  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.classList.remove('show'); });
  });
</script>
</body>
</html>`;
}

export function deactivate() {}
