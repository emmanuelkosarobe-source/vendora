export type UserRole = 'customer' | 'business_owner' | 'admin';
export type BusinessStatus = 'pending' | 'approved' | 'rejected' | 'suspended';
export type ItemType = 'product' | 'service';
export type EventType =
  | 'profile_view'
  | 'product_view'
  | 'whatsapp_click'
  | 'call_click'
  | 'share_click';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  description: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface Business {
  id: string;
  owner_id: string;
  category_id: string;
  name: string;
  slug: string;
  short_description: string;
  description: string | null;
  logo_url: string | null;
  cover_url: string | null;
  phone: string;
  whatsapp: string;
  address: string;
  area: string;
  city: string;
  state: string;
  opening_hours: Record<string, string> | null;
  instagram_url: string | null;
  facebook_url: string | null;
  status: BusinessStatus;
  is_verified: boolean;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
  category?: Category;
}

export interface Product {
  id: string;
  business_id: string;
  name: string;
  description: string | null;
  price: number;
  type: ItemType;
  image_url: string | null;
  is_available: boolean;
  created_at: string;
  updated_at: string;
}

export interface BusinessImage {
  id: string;
  business_id: string;
  image_url: string;
  caption: string | null;
  sort_order: number;
  created_at: string;
}
