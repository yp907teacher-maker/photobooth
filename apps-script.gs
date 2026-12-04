// 拍貼機 → Google 雲端硬碟 上傳程式
// 照片會存到你雲端硬碟的「拍貼機照片」資料夾，並設成「知道連結的人都能查看」。

const KEY = 'xmas2026';            // ← 自己改一組密碼，拍貼機網頁的「雲端設定」要填一樣的
const FOLDER_NAME = '拍貼機照片';   // ← 雲端硬碟裡的資料夾名稱

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    if (data.key !== KEY) return reply({ ok: false, error: '密碼不對' });

    const bytes = Utilities.base64Decode(data.image);
    const blob = Utilities.newBlob(bytes, 'image/jpeg', data.name || ('拍貼-' + Date.now() + '.jpg'));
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
