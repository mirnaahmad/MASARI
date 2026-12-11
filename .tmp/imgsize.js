const fs = require('fs');
const file =
  'C:/Users/TECHNO/Downloads/Telegram Desktop/05_·_UI_Screens_—_تطبيق_الراكب_التصميم_النهائي.png';
const buf = fs.readFileSync(file);
if (buf.slice(1, 4).toString() !== 'PNG') throw new Error('not png');
console.log(buf.readUInt32BE(16), 'x', buf.readUInt32BE(20));
