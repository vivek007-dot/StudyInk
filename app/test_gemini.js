require('dotenv').config({ path: '.env.local' });
const key = process.env.GEMINI_API_KEY;
async function testModel(modelName) {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${key}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'Hello' }] }] })
  });
  console.log(modelName + ' status: ' + res.status);
}
(async () => {
  await testModel('gemini-1.5-flash');
  await testModel('gemini-2.5-flash');
  await testModel('gemini-3.5-flash');
})();
