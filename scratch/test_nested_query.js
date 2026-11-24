const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(
  'https://toyphfwislbqfoentxya.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRveXBoZndpc2xicWZvZW50eHlhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc5Mjc3MDg4MiwiZXhwIjoyMTA4MzQ2ODgyfQ.Ar9J5THecigr6GV23a_lgZRGJF8lAU4TOIhiBf6sXFc'
);

async function testQuery() {
  const queryStr = '*, order_items(id, product_title, product_size, price_at_purchase, quantity, variant_id, product_variants(id, products(id, slug, title, product_images(image_url, is_primary))))';
  const { data, error } = await supabase.from('orders').select(queryStr).limit(2);
  console.log('Query result error:', error);
  console.log('Sample order count:', data ? data.length : 0);
  if (data && data.length) {
    console.log('Sample order items count:', data[0].order_items?.length);
  }
}
testQuery();
