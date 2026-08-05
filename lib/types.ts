export type Category = {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
  created_at: string;
};

export type Allergen =
  | 'gluten'
  | 'lactose'
  | 'peixe'
  | 'crustaceos'
  | 'castanhas';

export type Product = {
  id: string;
  category_id: string;
  name: string;
  description: string;
  price_cents: number;
  image_url: string | null;
  is_available: boolean;
  is_featured: boolean;
  sort_order: number;
  spicy: boolean;
  vegetarian: boolean;
  vegan: boolean;
  allergens: Allergen[];
  created_at: string;
  updated_at: string;
};

export type DayKey = 'seg' | 'ter' | 'qua' | 'qui' | 'sex' | 'sab' | 'dom';

export type DayHours = {
  open: string;
  close: string;
  closed: boolean;
};

export type WeekHours = Record<DayKey, DayHours>;

export type Settings = {
  id: number;
  restaurant_name: string;
  whatsapp_number: string;
  address: string;
  maps_url: string | null;
  hours: WeekHours;
  delivery_fee_cents: number;
  min_order_cents: number;
  currency: string;
};
