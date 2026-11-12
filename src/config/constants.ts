import type { BusinessType, CategorySlug, OrderStatus, ProductUnit, StoreStatus } from "@/types/db";

/** All 64 districts of Bangladesh. */
export const DISTRICTS = [
  "Bagerhat", "Bandarban", "Barguna", "Barishal", "Bhola", "Bogura", "Brahmanbaria", "Chandpur",
  "Chapai Nawabganj", "Chattogram", "Chuadanga", "Cox's Bazar", "Cumilla", "Dhaka", "Dinajpur",
  "Faridpur", "Feni", "Gaibandha", "Gazipur", "Gopalganj", "Habiganj", "Jamalpur", "Jashore",
  "Jhalokathi", "Jhenaidah", "Joypurhat", "Khagrachhari", "Khulna", "Kishoreganj", "Kurigram",
  "Kushtia", "Lakshmipur", "Lalmonirhat", "Madaripur", "Magura", "Manikganj", "Meherpur",
  "Moulvibazar", "Munshiganj", "Mymensingh", "Naogaon", "Narail", "Narayanganj", "Narsingdi",
  "Natore", "Netrokona", "Nilphamari", "Noakhali", "Pabna", "Panchagarh", "Patuakhali", "Pirojpur",
  "Rajbari", "Rajshahi", "Rangamati", "Rangpur", "Satkhira", "Shariatpur", "Sherpur", "Sirajganj",
  "Sunamganj", "Sylhet", "Tangail", "Thakurgaon",
] as const;

export const CATEGORY_SLUGS: CategorySlug[] = ["handicraft", "gi_product", "fresh_farm"];

/** URL slug (hyphen) <-> DB slug (underscore). */
export const categoryUrlSlug = (slug: CategorySlug) => slug.replace("_", "-");
export const categoryFromUrl = (s: string): CategorySlug | null => {
  const v = s.replace("-", "_") as CategorySlug;
  return CATEGORY_SLUGS.includes(v) ? v : null;
};

export const BUSINESS_TYPES = ["individual", "small_business", "registered_company", "cooperative"] as const satisfies readonly BusinessType[];
export const BUSINESS_TYPE_LABEL: Record<BusinessType, string> = {
  individual: "Individual maker or farmer",
  small_business: "Small business or workshop",
  registered_company: "Registered company",
  cooperative: "Cooperative or artisan group",
};
export const CATEGORY_LABEL: Record<CategorySlug, string> = {
  handicraft: "Handicraft",
  gi_product: "GI Product",
  fresh_farm: "Fresh Farm",
};

export const UNITS: ProductUnit[] = ["piece", "kg", "gram", "litre", "dozen"];

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const STORE_STATUS_LABEL: Record<StoreStatus, string> = {
  pending: "Pending review",
  approved: "Approved",
  rejected: "Rejected",
  suspended: "Suspended",
};

export const LOW_STOCK_THRESHOLD = 5;

/** Bangladeshi mobile number, with or without +88. */
export const BD_PHONE = /^(?:\+?88)?01[3-9]\d{8}$/;
