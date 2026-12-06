const path = require('path');
const fs = require('fs');
require('dotenv').config({ quiet: true });

const oculta = (v) => (v ? v.replace(/:[^:@/]+@/, ':***@') : '(VACÍO)');

console.log('Carpeta desde donde corre:', process.cwd());
console.log('¿Existe .env aquí?:', fs.existsSync(path.join(process.cwd(), '.env')));
console.log('DATABASE_URL:', oculta(process.env.DATABASE_URL));
console.log('DB_SSL:', process.env.DB_SSL || '(VACÍO)');
console.log('JWT_SECRET definido:', Boolean(process.env.JWT_SECRET));
console.log('EMAIL_MODO:', process.env.EMAIL_MODO || '(VACÍO)');
console.log('GOOGLE_CLIENT_ID empieza con:', (process.env.GOOGLE_CLIENT_ID || '(VACÍO)').slice(0, 12));