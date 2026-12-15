import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  deleteDoc,
  where,
  Unsubscribe,
} from 'firebase/firestore';
import { auth, db } from '../src/firebase';
import { DEFAULT_STORE_CONFIG, INITIAL_PRODUCTS } from '../data/defaults';
import { OrderRecord, OrderStatus, Product, StoreConfig } from '../types/store';

const PRODUCTS_COL = 'products';
const ORDERS_COL = 'orders';
const CONFIG_DOC = doc(db, 'settings', 'storeConfig');

export async function ensureDefaultStoreSetup(): Promise<void> {
  if (!auth.currentUser) return;

  const configSnap = await getDoc(CONFIG_DOC);
  if (!configSnap.exists()) {
    await setDoc(CONFIG_DOC, DEFAULT_STORE_CONFIG);
  }

  const productsSnap = await getDocs(collection(db, PRODUCTS_COL));
  if (productsSnap.empty) {
    await Promise.all(
      INITIAL_PRODUCTS.map((item) => setDoc(doc(db, PRODUCTS_COL, item.id), item))
    );
  }
}

export function subscribeToProducts(callback: (products: Product[]) => void): Unsubscribe {
  const q = query(collection(db, PRODUCTS_COL), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const items: Product[] = snapshot.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Product, 'id'>),
    }));
    callback(items);
  });
}

export async function saveProduct(product: Product): Promise<void> {
  const id = product.id || `prod-${Date.now()}`;
  const payload: Product = {
    ...product,
    id,
    createdAt: product.createdAt || new Date().toISOString(),
  };
  await setDoc(doc(db, PRODUCTS_COL, id), payload);
}

export async function removeProduct(productId: string): Promise<void> {
  await deleteDoc(doc(db, PRODUCTS_COL, productId));
}

export function subscribeToStoreConfig(callback: (config: StoreConfig) => void): Unsubscribe {
  return onSnapshot(CONFIG_DOC, (snap) => {
    if (snap.exists()) {
      const data = snap.data() as Partial<StoreConfig>;
      callback({
        ...DEFAULT_STORE_CONFIG,
        ...data,
        deliveryZones: {
          ...DEFAULT_STORE_CONFIG.deliveryZones,
          ...(data.deliveryZones || {}),
        },
        payment: {
          ...DEFAULT_STORE_CONFIG.payment,
          ...(data.payment || {}),
        },
      });
    } else {
      callback(DEFAULT_STORE_CONFIG);
    }
  });
}

export async function updateStoreConfig(config: StoreConfig): Promise<void> {
  await setDoc(CONFIG_DOC, config, { merge: true });
}

export function generateTrackingCode(): string {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `S11-${randomDigits}`;
}

export async function createOrder(
  orderData: Omit<OrderRecord, 'id' | 'trackingId' | 'createdAt' | 'updatedAt' | 'status'>
): Promise<OrderRecord> {
  const trackingId = generateTrackingCode();
  const id = `ord-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
  const now = new Date().toISOString();

  const record: OrderRecord = {
    ...orderData,
    id,
    trackingId,
    status: 'Order Placed',
    createdAt: now,
    updatedAt: now,
  };

  await setDoc(doc(db, ORDERS_COL, id), record);
  return record;
}

export async function findOrderByTrackingOrPhone(queryText: string): Promise<OrderRecord[]> {
  const cleaned = queryText.trim();
  if (!cleaned) return [];

  const upperTracking = cleaned.toUpperCase();
  const byTrackingQ = query(collection(db, ORDERS_COL), where('trackingId', '==', upperTracking));
  const trackingSnap = await getDocs(byTrackingQ);

  if (!trackingSnap.empty) {
    return trackingSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OrderRecord, 'id'>) }));
  }

  const byPhoneQ = query(collection(db, ORDERS_COL), where('customer.phone', '==', cleaned));
  const phoneSnap = await getDocs(byPhoneQ);
  return phoneSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OrderRecord, 'id'>) }));
}

export function subscribeToAllOrders(callback: (orders: OrderRecord[]) => void): Unsubscribe {
  const q = query(collection(db, ORDERS_COL), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const orders: OrderRecord[] = snapshot.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<OrderRecord, 'id'>),
    }));
    callback(orders);
  });
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  await updateDoc(doc(db, ORDERS_COL, orderId), {
    status,
    updatedAt: new Date().toISOString(),
  });
    }
