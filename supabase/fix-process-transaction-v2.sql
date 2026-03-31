-- Fix process_transaction RPC Function (v2 - fixes ambiguous column reference)
-- Run this in Supabase SQL Editor

-- Drop existing function
DROP FUNCTION IF EXISTS process_transaction(UUID, UUID, TEXT, INTEGER);

-- Recreate with unambiguous column names in RETURNS TABLE
CREATE OR REPLACE FUNCTION process_transaction(
  p_product_id UUID,
  p_user_id UUID,
  p_type TEXT,
  p_quantity INTEGER
)
RETURNS TABLE(
  out_id UUID,
  out_product_id UUID,
  out_user_id UUID,
  out_type TEXT,
  out_quantity INTEGER,
  out_balance_after INTEGER,
  out_created_at TIMESTAMPTZ
) AS $$
DECLARE
  v_current_qty INTEGER;
  v_new_qty INTEGER;
BEGIN
  IF p_type NOT IN ('RECEIVE', 'ISSUE') THEN
    RAISE EXCEPTION 'Invalid transaction type: %. Must be RECEIVE or ISSUE', p_type;
  END IF;

  IF p_quantity <= 0 THEN
    RAISE EXCEPTION 'Quantity must be greater than 0';
  END IF;

  SELECT qty INTO v_current_qty FROM products WHERE id = p_product_id;

  IF v_current_qty IS NULL THEN
    RAISE EXCEPTION 'Product not found';
  END IF;

  IF p_type = 'ISSUE' AND v_current_qty < p_quantity THEN
    RAISE EXCEPTION 'Insufficient stock. Current quantity: %, requested: %', v_current_qty, p_quantity;
  END IF;

  IF p_type = 'RECEIVE' THEN
    v_new_qty := v_current_qty + p_quantity;
  ELSE
    v_new_qty := v_current_qty - p_quantity;
  END IF;

  UPDATE products SET qty = v_new_qty WHERE id = p_product_id;

  RETURN QUERY
  INSERT INTO transactions (product_id, user_id, type, quantity, balance_after)
  VALUES (p_product_id, p_user_id, p_type, p_quantity, v_new_qty)
  RETURNING 
    transactions.id,
    transactions.product_id,
    transactions.user_id,
    transactions.type,
    transactions.quantity,
    transactions.balance_after,
    transactions.created_at;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION process_transaction(UUID, UUID, TEXT, INTEGER) TO authenticated;
