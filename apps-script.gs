// 拍貼機 → Google 雲端硬碟 上傳程式（第 4 版：先開資料夾給 QR Code，再一個一個放照片、GIF；花絮影片統一放「全部花絮影片」）
// 每拍一組，會在雲端硬碟「拍貼機照片」資料夾裡開一個小資料夾，設成「知道連結的人都能查看」，
// QR Code 連到這個小資料夾，照片、動態 GIF、花絮影片上傳完就會陸續出現。

const KEY = 'xmas2026';            // ← 密碼，拍貼機網頁要用一樣的
const FOLDER_NAME = '拍貼機照片';   // ← 雲端硬碟裡的資料夾名稱

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    if (data.key !== KEY) return reply({ ok: false, error: '密碼不對' });

    // 第 3 版：先開資料夾（馬上回傳網址給 QR Code）
    if (data.action === 'mkdir') {
      const sub = getFolder().createFolder(data.folder || ('拍貼-' + Date.now()));
      sub.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      return reply({ ok: true, id: sub.getId(), url: sub.getUrl() });
    }

    // 第 3 版：把一個檔案放進剛剛開的資料夾
    if (data.action === 'put') {
      // 第 4 版：花絮影片統一放進「全部花絮影片」大資料夾（不公開）
      if (data.shared) {
        const it = getFolder().getFoldersByName(String(data.shared));
        const big = it.hasNext() ? it.next() : getFolder().createFolder(String(data.shared));
        big.createFile(Utilities.newBlob(Utilities.base64Decode(data.data), data.mime, data.name));
        return reply({ ok: true });
      }
      const sub = DriveApp.getFolderById(data.folderId);
      if (!isInside(sub)) return reply({ ok: false, error: '資料夾不對' });
      sub.createFile(Utilities.newBlob(Utilities.base64Decode(data.data), data.mime, data.name));
      return reply({ ok: true });
    }

    // 第 2 版：照片＋GIF 一次放進同一個小資料夾
    if (data.files && data.files.length) {
      const sub = getFolder().createFolder(data.folder || ('拍貼-' + Date.now()));
      data.files.forEach(f => {
        sub.createFile(Utilities.newBlob(Utilities.base64Decode(f.data), f.mime, f.name));
      });
      sub.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      return reply({ ok: true, id: sub.getId(), url: sub.getUrl() });
    }

    // 第 1 版：只有一張照片
    const blob = Utilities.newBlob(Utilities.base64Decode(data.image), 'image/jpeg', data.name || ('拍貼-' + Date.now() + '.jpg'));
    const file = getFolder().createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    return reply({ ok: true, id: file.getId(), url: 'https://drive.google.com/file/d/' + file.getId() + '/view' });
  } catch (err) {
    return reply({ ok: false, error: String(err) });
  }
}

// 只允許放進「拍貼機照片」底下的資料夾
function isInside(folder) {
  const root = getFolder().getId();
  const parents = folder.getParents();
  while (parents.hasNext()) if (parents.next().getId() === root) return true;
  return false;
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
