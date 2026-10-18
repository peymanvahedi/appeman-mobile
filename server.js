const http = require('http');
const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, 'db.json');

const defaultData = {
  projects: [
    { id: 1, title: 'طراحی هویت بصری', client: 'زاگرس یدک', amount: '۴۵,۰۰۰,۰۰۰', status: 'تکمیل شده', deadline: '۱۴۰۳/۰۸/۱۲' },
    { id: 2, title: 'توسعه اپلیکیشن موبایل', client: 'فروشگاه آنلاین', amount: '۸۵,۰۰۰,۰۰۰', status: 'در حال انجام', deadline: '۱۴۰۳/۰۹/۰۱' },
    { id: 3, title: 'بازطراحی پنل ادمین', client: 'توسعه‌گران برتر', amount: '۳۲,۰۰۰,۰۰۰', status: 'در صف انتظار', deadline: '۱۴۰۳/۰۹/۱۵' }
  ],
  transactions: [
    { id: 1, title: 'پیش‌پرداخت پروژه اپلیکیشن', type: 'income', amount: '+ ۴۰,۰۰۰,۰۰۰ تومان', date: 'امروز، ۱۰:۳۰' },
    { id: 2, title: 'خرید هاست ابری سرور', type: 'expense', amount: '- ۲,۵۰۰,۰۰۰ تومان', date: 'دیروز' },
    { id: 3, title: 'تسویه حساب طراحی لوگو', type: 'income', amount: '+ ۴۵,۰۰۰,۰۰۰ تومان', date: '۳ روز پیش' }
  ]
};

if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify(defaultData, null, 2));
}

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.url === '/api/data' && req.method === 'GET') {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(raw);
    return;
  }

  if (req.url === '/api/data' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const parsed = JSON.parse(body);
        fs.writeFileSync(DB_FILE, JSON.stringify(parsed, null, 2));
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true }));
      } catch (e) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'invalid json' }));
      }
    });
    return;
  }

  res.writeHead(404);
  res.end();
});

server.listen(3006, () => {
  console.log('Database API running on port 3006');
});
