export type UserRole = "customer" | "admin";

export type OrderStatus =
  | "Pending"
  | "Confirmed"
  | "Preparing"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled";

export const ORDER_STATUSES: OrderStatus[] = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

export const ORDER_PROGRESS_STEPS: OrderStatus[] = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Out for Delivery",
  "Delivered",
];

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  created_at: string;
}

export interface Restaurant {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  cuisine_type: string;
  image_url: string | null;
  address: string;
  delivery_time_min: number;
  delivery_time_max: number;
  delivery_fee: number;
  min_order_amount: number;
  rating_display: number;
  is_featured: boolean;
  is_active: boolean;
  created_at: string;
}

export interface FoodCategory {
  id: string;
  name: string;
  slug: string;
  image_url: string | null;
  sort_order: number;
}

export interface FoodItem {
  id: string;
  restaurant_id: string;
  category_id: string | null;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  is_vegetarian: boolean;
  is_popular: boolean;
  is_available: boolean;
  created_at: string;
  restaurants?: Pick<Restaurant, "id" | "name" | "slug" | "delivery_fee" | "delivery_time_min" | "delivery_time_max" | "is_active"> | null;
  food_categories?: Pick<FoodCategory, "id" | "name" | "slug"> | null;
}

export interface DeliveryAddress {
  id: string;
  user_id: string;
  label: string;
  recipient_name: string;
  phone: string;
  street_address: string;
  area: string | null;
  city: string;
  instructions: string | null;
  is_default: boolean;
  created_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  food_item_id: string | null;
  item_name_snapshot: string;
  unit_price_snapshot: number;
  quantity: number;
  line_total: number;
}

export interface Order {
  id: string;
  order_number: string;
  user_id: string;
  restaurant_id: string | null;
  restaurant_name_snapshot: string;
  delivery_address_id: string | null;
  customer_name: string;
  customer_phone: string;
  delivery_address_snapshot: string;
  delivery_notes: string | null;
  payment_method: "COD";
  status: OrderStatus;
  subtotal: number;
  delivery_fee: number;
  total_amount: number;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
}

export interface CartRestaurantMeta {
  id: string;
  name: string;
  slug: string;
  delivery_fee: number;
  min_order_amount: number;
  delivery_time_min: number;
  delivery_time_max: number;
}

export interface CartItem {
  food_item_id: string;
  name: string;
  price: number;
  image_url: string | null;
  quantity: number;
}

export interface CartState {
  restaurant: CartRestaurantMeta | null;
  items: CartItem[];
}
