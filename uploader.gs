const BASE = 'https://raw.githubusercontent.com/imammahdichanal-gif/mahdi/main/';
const PLAYLIST = 'PLAlU2pOfu0dQ';

function uploadDaily() {
  const props = PropertiesService.getScriptProperties();
  const n = Number(props.getProperty('next') || 0);
  const list = JSON.parse(UrlFetchApp.fetch(BASE + 'list.json?t=' + Date.now()).getContentText());
  if (n >= list.length) { console.log('خلصت الفيديوات'); return; }
  const v = list[n];
  const blob = UrlFetchApp.fetch(BASE + v.file).getBlob().setContentType('video/mp4');
  const res = YouTube.Videos.insert({
    snippet: { title: v.title, description: v.description, categoryId: '27', defaultLanguage: 'ar' },
    status: { privacyStatus: 'public', selfDeclaredMadeForKids: false }
  }, 'snippet,status', blob);
  props.setProperty('next', String(n + 1));
  try {
    YouTube.PlaylistItems.insert({ snippet: { playlistId: PLAYLIST, resourceId: { kind: 'youtube#video', videoId: res.id } } }, 'snippet');
  } catch (e) { console.log(e); }
  console.log('انتشر: ' + v.title);
}

function setup() {
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('uploadDaily').timeBased().everyDays(1).atHour(18).create();
  uploadDaily();
}
