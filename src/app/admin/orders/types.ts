//./src/app/admin/orders/types.ts

import { createClient } from "@/supabase/server";
import { QueryData } from "@supabase/supabase-js";

const supabase = await createClient();

const ordersWithProductsQuery = supabase
  .from('order')
  // CHANGED: make the nested select explicit for better type inference
  .select(', order_items:order_item(, product()), user()')
  .order('created_at', { ascending: false });

export type OrdersWithProducts = QueryData<typeof ordersWithProductsQuery>;
