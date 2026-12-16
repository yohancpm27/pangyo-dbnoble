/**
 * 입주자명부 PDF 업로드 받기 (Google Apps Script 웹 앱)
 *
 * resident-register.html 의 "관리사무소 제출" 버튼이 PDF를 이 웹 앱으로 보내면,
 * 아래 FOLDER_ID 의 Google Drive 폴더에 파일로 저장한다.
 * 설정 방법은 apps-script/README.md 를 본다.
 */

// 저장할 Google Drive 폴더 ID (폴더 주소 .../folders/ 뒤의 문자열)
const FOLDER_ID = '여기에_폴더_ID를_넣으세요';

// 받을 수 있는 최대 크기 (10 MB)
const MAX_BYTES = 10 * 1024 * 1024;

// 파일명 형식: 작성일(yymmdd)_동_호_입주자명_작성시간(hhmmss).pdf  예) 261216_101동_1203호_홍길동_142530.pdf
const NAME_PATTERN = /^\d{6}_\d{1,5}동_\d{1,5}호_[^\\/:*?"<>|_\s]{1,20}_\d{6}\.pdf$/;

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const name = String(data.filename || '');
    if (!NAME_PATTERN.test(name)) throw new Error('파일명 형식이 올바르지 않습니다.');

    const bytes = Utilities.base64Decode(String(data.pdf || ''));
    if (bytes.length === 0 || bytes.length > MAX_BYTES) throw new Error('파일 크기가 올바르지 않습니다.');
    // PDF 파일인지 확인 (%PDF 로 시작)
    if (String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]) !== '%PDF') {
      throw new Error('PDF 파일이 아닙니다.');
    }

    const blob = Utilities.newBlob(bytes, 'application/pdf', name);
    const file = DriveApp.getFolderById(FOLDER_ID).createFile(blob);
    return json_({ ok: true, name: file.getName() });
  } catch (err) {
    return json_({ ok: false, error: String((err && err.message) || err) });
  }
}

// 주소가 살아 있는지 브라우저로 열어 확인할 때 사용
function doGet() {
  return json_({ ok: true, service: '입주자명부 업로드' });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
