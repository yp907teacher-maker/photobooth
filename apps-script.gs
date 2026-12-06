// 拍貼機 → Google 雲端硬碟 上傳程式（第 2 版：照片＋動態 GIF）
// 每拍一組，會在雲端硬碟「拍貼機照片」資料夾裡開一個小資料夾，放列印用的照片和動態 GIF，
// 並把這個小資料夾設成「知道連結的人都能查看」，QR Code 會連到這個小資料夾。

const KEY = 'xmas2026';            // ← 自己改一組密碼，拍貼機網頁的「雲端設定」要填一樣的
const FOLDER_NAME = '拍貼機照片';   // ← 雲端硬碟裡的資料夾名稱

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    if (data.key !== KEY) return reply({ ok: false, error: '密碼不對' });

    // 新版：照片＋GIF 放進同一個小資料夾
    if (data.files && data.files.length) {
      const sub = getFolder().createFolder(data.folder || ('拍貼-' + Date.now()));
      data.files.forEach(f => {
        sub.createFile(Utilities.newBlob(Utilities.base64Decode(f.data), f.mime, f.name));
      });
      sub.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      return reply({ ok: true, id: sub.getId(), url: sub.getUrl() });
    }

    // 舊版：只有一張照片
    const blob = Utilities.newBlob(Utilities.base64Decode(data.image), 'image/jpeg', data.name || ('拍貼-' + Date.now() + '.jpg'));
    const file = getFolder().createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    return reply({ ok: true, id: file.getId(), url: 'https://drive.google.com/file/d/' + file.getId() + '/view' });
  } catch (err) {
    return reply({ ok: false, error: String(err) });
  }
}

function getFolder() {
  const it = DriveApp.getFoldersByName(FOLDER_NAME);
  return it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER_NAME);
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// 第一次可以先按「執行」這個函式，讓 Google 跳出授權畫面
function 授權測試() {
  getFolder();
}
