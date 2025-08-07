const bcrypt = require('bcryptjs');

async function run() {
  const password = 'PIC_GM_2025!';
  const hash = await bcrypt.hash(password, 10);
  console.log(hash);
}

run();
