import { Product, StoreConfig } from '../types/store';

export const DEFAULT_STORE_CONFIG: StoreConfig = {
  storeName: 'shopping',
  supportWhatsapp: '8801878551516',
  supportNote: 'সাহায্যের জন্য এই নাম্বারে যোগাযোগ করুন',
  deliveryZones: {
    insideDhaka: 70,
    outsideDhaka: 130,
  },
  payment: {
    cashOnDeliveryEnabled: true,
    nagadEnabled: true,
    nagadNumber: '01878551516',
    nagadInstruction: 'নগদ Send Money করে ট্রানজেকশন আইডি ও সেন্ডার নাম্বার দিন।',
  },
};

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-mens-shirt-1',
    name: 'প্রিমিয়াম কটন ফরমাল শার্ট',
    category: 'men',
    subCategory: 'শার্ট',
    price: 1250,
    discountPrice: 990,
    description: 'আরামদায়ক সফট কটন ফেব্রিকে তৈরি দৈনন্দিন ও অফিশিয়াল ব্যবহারের জন্য উপযোগী শার্ট।',
    images: [
      'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80',
    ],
    sizes: ['M', 'L', 'XL', 'XXL'],
    colors: ['নেভি ব্লু', 'হোয়াইট', 'অলিভ'],
    stock: 25,
    featured: true,
    createdAt: '2026-12-01T10:00:00.000Z',
  },
  {
    id: 'prod-mens-panjabi-1',
    name: 'এমব্রয়ডারি প্রিমিয়াম পাঞ্জাবি',
    category: 'men',
    subCategory: 'পাঞ্জাবি',
    price: 1850,
    discountPrice: 1490,
    description: 'নিখুঁত ফিনিশিং ও আরামদায়ক কাটিংয়ে তৈরি বিশেষ আয়োজনের পাঞ্জাবি।',
    images: [
      'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=900&q=80',
    ],
    sizes: ['M', 'L', 'XL'],
    colors: ['সাদা', 'অফ-হোয়াইট'],
    stock: 18,
    featured: true,
    createdAt: '2026-12-02T10:00:00.000Z',
  },
  {
    id: 'prod-womens-borka-1',
    name: 'মডেস্ট দুবাই চেরি বোরকা সেট',
    category: 'women',
    subCategory: 'বোরকা',
    price: 2450,
    discountPrice: 1990,
    description: 'হালকা ও শ্বাসপ্রশ্বাসযোগ্য ফেব্রিকে তৈরি ম্যাচিং ওড়না/হিজাবসহ বোরকা সেট।',
    images: [
      'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=900&q=80',
    ],
    sizes: ['52', '54', '56'],
    colors: ['ব্ল্যাক', 'ম্যারুন'],
    stock: 20,
    featured: true,
    createdAt: '2026-12-03T10:00:00.000Z',
  },
  {
    id: 'prod-womens-threepiece-1',
    name: 'জামদানি মোটিফ থ্রি পিস',
    category: 'women',
    subCategory: 'থ্রি পিস',
    price: 2200,
    discountPrice: 1790,
    description: 'কামিজ, সালোয়ার ও ওড়নার পূর্ণ সেট—উৎসব ও নিয়মিত ব্যবহারের জন্য মানানসই।',
    images: [
      'https://images.unsplash.com/photo-1610030469983-98e56b41c479?auto=format&fit=crop&w=900&q=80',
    ],
    sizes: ['Free Size'],
    colors: ['ক্রিমসন', 'টিল'],
    stock: 15,
    featured: true,
    createdAt: '2026-12-04T10:00:00.000Z',
  },
];
