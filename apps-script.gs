/******************************************************************
 *  교수자 AI 역량 자기진단 — Google Apps Script 백엔드
 *  ----------------------------------------------------------------
 *  [설치 방법]  배포가이드.md 참고 (요약)
 *   1) sheets.google.com 에서 새 스프레드시트 생성
 *   2) 확장프로그램 → Apps Script 열기
 *   3) 이 파일 전체 내용을 붙여넣고 저장
 *   4) 배포 → 새 배포 → 유형: '웹 앱'
 *        - 실행 계정: 나(본인)
 *        - 액세스 권한: 모든 사용자(Anyone)
 *   5) 생성된 웹앱 URL(.../exec)을 config.js 의 BACKEND_URL 에 붙여넣기
 ******************************************************************/

var SHEET_NAME = 'responses';
var HEADERS = ['timestamp','phase','group',
  'q1','q2','q3','q4','q5','q6','q7','q8','q9','q10'];

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(HEADERS);
  }
  if (sh.getLastRow() === 0) sh.appendRow(HEADERS);
  return sh;
}

/* ---- 설문 제출(POST) ---- */
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var sh = getSheet_();
    var row = [
      data.ts || new Date().toISOString(),
      data.phase || '',
      data.group || '',
      num_(data.q1), num_(data.q2), num_(data.q3), num_(data.q4), num_(data.q5),
      num_(data.q6), num_(data.q7), num_(data.q8), num_(data.q9), num_(data.q10)
    ];
    sh.appendRow(row);
    return json_({ status: 'ok' });
  } catch (err) {
    return json_({ status: 'error', message: String(err) });
  }
}

/* ---- 대시보드 조회(GET ?action=read) ---- */
function doGet(e) {
  var action = (e && e.parameter && e.parameter.action) || 'read';
  if (action === 'read') {
    var sh = getSheet_();
    var values = sh.getDataRange().getValues();
    var out = [];
    for (var i = 1; i < values.length; i++) {
      var r = values[i];
      if (!r[1]) continue; // phase 비어있는 행 건너뛰기
      out.push({
        ts: r[0], phase: r[1], group: r[2],
        q1: r[3], q2: r[4], q3: r[5], q4: r[6], q5: r[7],
        q6: r[8], q7: r[9], q8: r[10], q9: r[11], q10: r[12]
      });
    }
    return json_(out);
  }
  return json_({ status: 'ok', message: 'AI competency survey backend' });
}

function num_(v) { var n = Number(v); return isNaN(n) ? '' : n; }

function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
