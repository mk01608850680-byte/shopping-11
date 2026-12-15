export type CategoryType = 'men' | 'women';

export type OrderStatus =
  | 'Order Placed'
  | 'Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export type PaymentMethodType = 'cash_on_delivery' | 'nagad';

export interface Product {
  id: string;
  name: string;
  category: CategoryType;
  subCategory: string;
  price: number;
  discountPrice?: number;
  description: string;
  images: string[];
  sizes: string[];
  colors: string[];
  stock: number;
  featured?: boolean;
  createdAt?: string;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  selectedSize?: string;
  selectedColor?: string;
  quantity: number;
}

export interface DeliveryZones {
  insideDhaka: number;
  outsideDhaka: number;
}

export interface PaymentConfig {
  cashOnDeliveryEnabled: boolean;
  nagadEnabled: boolean;
  nagadNumber: string;
  nagadInstruction: string;
}

export interface StoreConfig {
  storeName: string;
  supportWhatsapp: string;
  supportNote: string;
  deliveryZones: DeliveryZones;
  payment: PaymentConfig;
}

export interface OrderCustomerInfo {
  fullName: string;
  phone: string;
  address: string;
  zone: 'inside_dhaka' | 'outside_dhaka';
  note?: string;
}

export interface OrderItemSummary {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
}

export interface OrderRecord {
  id: string;
  trackingId: string;
  customer: OrderCustomerInfo;
  items: OrderItemSummary[];
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
  paymentMethod: PaymentMethodType;
  nagadSenderNumber?: string;
  nagadTransactionId?: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}
