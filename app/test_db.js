
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://ykyjdfwxdjvfytdxlzjb.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlreWpkZnd4ZGp2Znl0ZHhsempiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODkzMDMyMDQsImV4cCI6MjEwNDg3OTIwNH0.5RDCzrUrmo45NZ7qYedxCoHz_DrHjbvvujtS3hoqGfg');

async function test() {
  const { data, error } = await supabase.from('documents').select('*').limit(1);
  if (error) {
    console.error('Error:', error);
  } else if (data && data.length > 0) {
    console.log('Columns:', Object.keys(data[0]));
  } else {
    console.log('No data to determine columns.');
  }
}
test();

