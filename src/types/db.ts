// Row types mirroring supabase/migrations. Keep in sync when the schema changes.

export type UserRole = "customer" | "vendor" | "admin";
export type StoreStatus = "pending" | "approved" | "rejected" | "suspended";
export type ProductStatus = "pending" | "approved" | "rejected";
export type ProductUnit = "piece" | "kg" | "gram" | "litre" | "dozen";
export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
export type CategorySlug = "handicraft" | "gi_product" | "fresh_farm";

export type Profile = {
  id: string;
  full_name: string;
  phone: string | null;
  role: UserRole;
  is_suspended: boolean;
  created_at: string;
};

export type Store = {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  owner_name: string;
  description: string;
  phone: string;
  district: string;
  address: string;
  logo_url: string | null;
  document_url: string | null;
  status: StoreStatus;
  rejection_reason: string | null;
  suspension_reason: string | null;
  approved_by: string | null;
  approved_at: string | null;
  commission_rate: number;
  resubmitted_at: string | null;
  business_type: BusinessType;
  categories: CategorySlug[];
  trade_licence: string | null;
  social_url: string | null;
  years_active: number | null;
  created_at: string;
  updated_at: string;
};

export type BusinessType = "individual" | "small_business" | "registered_company" | "cooperative";

export type Category = {
  id: number;
  slug: CategorySlug;
  name: string;
  description: string;
  banner_image_url: string | null;
  sort_order: number;
};

export type Product = {
  id: string;
  store_id: string;
  category_id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  unit: ProductUnit;
  stock: number;
  min_quantity: number;
  origin_district: string | null;
  harvest_date: string | null;
  gi_certificate: string | null;
  images: string[];
  status: ProductStatus;
  rejection_reason: string | null;
  is_active: boolean;
  is_hidden_by_admin: boolean;
  created_at: string;
  updated_at: string;
};

export type CartItem = {
  id: string;
  customer_id: string;
  product_id: string;
  quantity: number;
  created_at: string;
};

export type Order = {
  id: string;
  order_number: string;
  customer_id: string;
  total_amount: number;
  delivery_name: string;
  delivery_phone: string;
  delivery_address: string;
  delivery_district: string;
  delivery_note: string | null;
  payment_method: "cod";
  status: OrderStatus;
  confirmed_at: string | null;
  shipped_at: string | null;
  delivered_at: string | null;
  cancelled_at: string | null;
  created_at: string;
  updated_at: string;
};

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string | null;
  store_id: string | null;
  product_name: string;
  product_slug: string | null;
  product_image: string | null;
  unit: ProductUnit;
  unit_price: number;
  quantity: number;
  subtotal: number;
  status: OrderStatus;
  updated_at: string;
};

export type AdminLog = {
  id: number;
  admin_id: string | null;
  action: string;
  target_type: string;
  target_id: string;
  note: string | null;
  created_at: string;
};

export type Review = {
  id: string;
  product_id: string;
  customer_id: string;
  reviewer_name: string;
  rating: number;
  comment: string;
  created_at: string;
  updated_at: string;
};

export type Banner = {
  id: string;
  title: string;
  body: string;
  cta_label: string;
  cta_href: string;
  image_url: string;
  tone: "ink" | "forest";
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};
