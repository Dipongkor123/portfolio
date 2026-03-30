const db = require('./db/database');
db.prepare("UPDATE profile SET avatar = '/uploads/profile-photo.jpg' WHERE id = 1").run();
const p = db.prepare('SELECT name, avatar FROM profile WHERE id = 1').get();
console.log('Profile:', p);
process.exit(0);
