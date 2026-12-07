/**
 * Réception des confirmations de présence dans une feuille Google Sheets.
 * À coller dans Extensions → Apps Script de la feuille (voir README, section 4).
 *
 * Chaque réponse ajoute une ligne :
 * Date | Famille | Nombre | Personnes présentes | Personne 1 | Personne 2 | …
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000); // deux familles qui répondent en même temps ne s'écrasent pas
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["Date", "Famille", "Nombre", "Personnes présentes"]);
      sheet.getRange(1, 1, 1, 4).setFontWeight("bold");
      sheet.setFrozenRows(1);
    }
    const p = e.parameter;
    const people = String(p.personnes || "").split("\n").map((s) => s.trim()).filter(String);
    sheet.appendRow([new Date(), p.famille, Number(p.nombre) || people.length, people.join(", ")].concat(people));
    return ContentService.createTextOutput("ok");
  } finally {
    lock.releaseLock();
  }
}
