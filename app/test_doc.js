
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
// We use the anon key. To read documents, we need to bypass RLS, but wait, the anon key is the only one we have.
// Let's just try to read the document_chunks table, which might not have strict RLS, or we can use the Next.js API.
fetch('http://localhost:3000/api/documents/process', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ documentId: 'dae5d476-7c69-4cd9-9d49-0881e3ff172d' })
}).then(res => res.json()).then(console.log).catch(console.error);

