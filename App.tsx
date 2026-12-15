import React, { useEffect, useMemo, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { auth } from './src/firebase';
import { CartItem, CategoryType, OrderRecord, Product, StoreConfig } from './types/store';
import { DEFAULT_STORE_CONFIG } from './data/defaults';
import {
  createOrder,
  findOrderByTrackingOrPhone,
  subscribeToProducts,
  subscribeToStoreConfig,
} from './services/firestoreService';
import AdminView from './components/AdminView';

type ViewMode = 'shop' | 'track' | 'admin';

const TRACKING_STEPS = [
  'Order Placed',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
] as const;

function getInitialView(): ViewMode {
  const params = new URLSearchParams(window.location.search);
  const v = params.get('view');
  if (v === 'admin') return 'admin';
  if (v === 'track') return 'track';
  return 'shop';
}

export default function App() {
  const [view, setView] = useState<ViewMode>(getInitialView);
  const [user, setUser] = useState<User | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [config, setConfig] = useState<StoreConfig>(DEFAULT_STORE_CONFIG);

  // Storefront filtering & sorting
  const [activeCategory, setActiveCategory] = useState<'all' | CategoryType>('all');
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc'>('newest');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Product modal & 5-image gallery
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [activeImageIdx, setActiveImageIdx] = useState<number>(0);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');

  // Cart drawer & checkout
  const [cartOpen, setCartOpen] = useState<boolean>(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [customerAddress, setCustomerAddress] = useState<string>('');
  const [deliveryZone, setDeliveryZone] = useState<'inside_dhaka' | 'outside_dhaka'>('inside_dhaka');
  const [paymentMethod, setPaymentMethod] = useState<'cash_on_delivery' | 'nagad'>('cash_on_delivery');
  const [nagadSender, setNagadSender] = useState<string>('');
  const [nagadTrxId, setNagadTrxId] = useState<string>('');
  const [submittingOrder, setSubmittingOrder] = useState<boolean>(false);
  const [placedOrder, setPlacedOrder] = useState<OrderRecord | null>(null);

  // Order tracker
  const [trackQuery, setTrackQuery] = useState<string>('');
  const [trackedOrders, setTrackedOrders] = useState<OrderRecord[]>([]);
  const [trackingLoading, setTrackingLoading] = useState<boolean>(false);
  const [hasSearchedTrack, setHasSearchedTrack] = useState<boolean>(false);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    const unsubProducts = subscribeToProducts(setProducts);
    const unsubConfig = subscribeToStoreConfig(setConfig);

    const handlePopState = () => setView(getInitialView());
    window.addEventListener('popstate', handlePopState);

    return () => {
      unsubAuth();
      unsubProducts();
      unsubConfig();
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const navigateView = (nextView: ViewMode) => {
    setView(nextView);
    const url = new URL(window.location.href);
    url.searchParams.set('view', nextView);
    window.history.pushState({}, '', url.toString());
  };

  const openProductModal = (prod: Product) => {
    setActiveProduct(prod);
    setActiveImageIdx(0);
    setSelectedSize(prod.sizes[0] || '');
    setSelectedColor(prod.colors[0] || '');
  };

  const addToCart = (prod: Product, size?: string, color?: string, openDrawer = true) => {
    const unitPrice = prod.discountPrice || prod.price;
    const chosenSize = size || prod.sizes[0] || '';
    const chosenColor = color || prod.colors[0] || '';

    setCart((prev) => {
      const existingIdx = prev.findIndex(
        (item) =>
          item.productId === prod.id &&
          item.selectedSize === chosenSize &&
          item.selectedColor === chosenColor
      );
      if (existingIdx > -1) {
        const updated = [...prev];
        updated[existingIdx] = {
          ...updated[existingIdx],
          quantity: updated[existingIdx].quantity + 1,
        };
        return updated;
      }
      return [
        ...prev,
        {
          productId: prod.id,
          name: prod.name,
          price: unitPrice,
          image: prod.images[0] || '',
          selectedSize: chosenSize,
          selectedColor: chosenColor,
          quantity: 1,
        },
      ];
    });

    if (openDrawer) {
      setActiveProduct(null);
      setPlacedOrder(null);
      setCartOpen(true);
    }
  };

  const updateCartQty = (index: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item, idx) =>
          idx === index ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const subCategories = useMemo(() => {
    const list = products
      .filter((p) => (activeCategory === 'all' ? true : p.category === activeCategory))
      .map((p) => p.subCategory)
      .filter(Boolean);
    return ['all', ...Array.from(new Set(list))];
  }, [products, activeCategory]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = products.filter((p) => {
      const catMatch = activeCategory === 'all' || p.category === activeCategory;
      const subMatch = selectedSubCategory === 'all' || p.subCategory === selectedSubCategory;
      const searchMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.subCategory.toLowerCase().includes(q);
      return catMatch && subMatch && searchMatch;
    });

    if (sortBy === 'price_asc') {
      return [...filtered].sort(
        (a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price)
      );
    }
    if (sortBy === 'price_desc') {
      return [...filtered].sort(
        (a, b) => (b.discountPrice || b.price) - (a.discountPrice || a.price)
      );
    }
    return filtered;
  }, [products, activeCategory, selectedSubCategory, sortBy, searchQuery]);

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const deliveryCharge =
    cart.length === 0
      ? 0
      : deliveryZone === 'inside_dhaka'
      ? config.deliveryZones.insideDhaka
      : config.deliveryZones.outsideDhaka;

  const grandTotal = subtotal + deliveryCharge;

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (!customerName.trim() || !customerPhone.trim() || !customerAddress.trim()) {
      alert('অন
