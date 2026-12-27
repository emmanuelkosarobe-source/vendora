import {
  Utensils,
  Shirt,
  Laptop,
  Scissors,
  Printer,
  Truck,
  ShoppingBasket,
  HeartPulse,
  Store,
  type LucideIcon,
} from 'lucide-react';

export function getCategoryIcon(name: string): LucideIcon {
  const n = name.toLowerCase();
  if (n.includes('food') || n.includes('restaurant') || n.includes('eat')) return Utensils;
  if (n.includes('fashion') || n.includes('apparel') || n.includes('cloth')) return Shirt;
  if (n.includes('electronic') || n.includes('repair') || n.includes('phone') || n.includes('laptop')) return Laptop;
  if (n.includes('beauty') || n.includes('salon') || n.includes('hair')) return Scissors;
  if (n.includes('print') || n.includes('stationery')) return Printer;
  if (n.includes('logistic') || n.includes('delivery')) return Truck;
  if (n.includes('grocer') || n.includes('supermarket') || n.includes('market')) return ShoppingBasket;
  if (n.includes('health') || n.includes('pharmacy') || n.includes('clinic')) return HeartPulse;
  return Store;
}
