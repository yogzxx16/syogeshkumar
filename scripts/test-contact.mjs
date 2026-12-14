const target = process.env.CONTACT_TEST_URL || 'http://localhost:5173/api/contact';

const res = await fetch(target, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: 'Test Visitor',
    email: 'visitor@example.com',
    message: 'Hello Yogesh, testing the local Build Desk contact endpoint.',
    website: '',
  }),
});

const text = await res.text();
console.log('HTTP', res.status);
console.log(text);
