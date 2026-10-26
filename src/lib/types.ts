// Mirrors api/serializers.py in the Django project exactly. DRF serializes
// DecimalField (and SerializerMethodFields wrapping one) as strings, not
// numbers — keep these as `string` and parse with Number()/parseFloat()
// only where you actually need to do arithmetic or formatting.

export interface Category {
  id: number;
  name: string;
  parent: number | null;
  icon: string;
  order: number;
}

export interface ProductVariant {
  id: number;
  weight: string;
  price_override: string | null;
  label: string;
  is_available: boolean;
  total_price: string;
}

export type PricingMode = "variable_weight" | "fixed_quantity" | "fixed_weight";

export interface SellingUnit {
  id: number;
  /** Machine-ish name ("crate", "dozen", "piece") — used on cart lines. */
  name: string;
  /** Display label ("Crate"). */
  label: string;
  factor: string;
  is_default: boolean;
  /** This unit's own price (not base price × factor). */
  price: string;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  category: Category | null;
  description: string;
  detail_description: string;
  season: string;
  farming_method: string;
  is_available: boolean;
  main_image: string | null;
  /** Every photo, in gallery order, with main_image already included as
   * images[0] — render this wholesale, not alongside main_image, or the
   * first photo duplicates. See ProductSerializer.get_images(). */
  images: string[];
  price: string;
  price_unit: string;
  origin: "farm" | "sourced";
  barcode: string | null;
  pricing_mode: PricingMode;
  weight_step: string;
  fixed_weight: string | null;
  weight_unit_label: string;
  variants: ProductVariant[];
  starting_price: string | null;
  starting_weight_label: string | null;
  locked_total_price: string | null;
  created_at: string;
  /** Only fixed_quantity products can have rows; [] otherwise. */
  selling_units: SellingUnit[];
  base_unit_label: string | null;
  /** 1 for fixed_quantity, null otherwise. */
  min_quantity: number | null;
  /** Same as weight_step for variable_weight, null otherwise. */
  step_quantity: string | null;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

// ─── Offers & cart quote (GET /offers/, POST /cart/quote/) ─────
// Money fields are DRF decimal strings, same as everywhere above.

export interface DiscountOffer {
  id: number;
  slug: string;
  name: string;
  image: string | null;
  original_price: string;
  offer_price: string;
  discount_percent: number;
  price_unit: string;
  is_available: boolean;
  offer_id: number;
  offer_title: string;
  end_date: string | null;
}

export interface ComboBundleItem {
  name: string;
  quantity: string;
  /** e.g. "kg", "dozen". Absent on older API responses. */
  unit?: string | null;
}

export interface ComboBundle {
  id: number;
  title: string;
  description: string;
  banner_image: string | null;
  items: ComboBundleItem[];
  combo_price: string;
  original_price: string;
  savings_percent: number;
  end_date: string | null;
  whatsapp_message: string;
}

export interface OffersResponse {
  discount_offers: DiscountOffer[];
  combo_bundles: ComboBundle[];
}

export interface QuoteLineOk {
  product_id: number;
  weight: string | null;
  quantity: number;
  variant_id: number | null;
  selling_unit_id: number | null;
  selling_unit_name: string | null;
  /** LINE totals (price × qty × weight), not unit prices. */
  normal_price: string;
  final_price: string;
  discount: string;
  offer_id: number | null;
  offer_title: string | null;
}

export interface QuoteLineError {
  product_id: number;
  error: string;
}

export type QuoteLine = QuoteLineOk | QuoteLineError;

export interface CartQuote {
  lines: QuoteLine[];
  subtotal: string;
  total_discount: string;
  total: string;
  offers_applied: boolean;
  login_required_for_offers: boolean;
}

// ─── Order responses (POST /orders/, GET /profile/orders/) ─────

export interface PricingSummary {
  subtotal: string;
  total_discount: string;
  total: string;
}

export interface OrderLineError {
  product_id: number;
  error: string;
}

/** One line of a stored order's cart_snapshot. Orders placed before
 * per-line pricing existed have only the first four keys. */
export interface OrderSnapshotLine {
  product_id: number;
  weight: string | null;
  qty: number;
  variant_id: number | null;
  selling_unit_id?: number | null;
  selling_unit_name?: string | null;
  normal_price?: string;
  final_price?: string;
  discount?: string;
  offer_id?: number | null;
  offer_title?: string | null;
}
