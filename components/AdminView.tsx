import React, { useState, useEffect } from 'react';
import { User, signInWithPopup, signOut } from 'firebase/auth';
import { auth, googleProvider } from '../src/firebase';
import {
  CategoryType,
  OrderRecord,
  OrderStatus,
  Product,
  StoreConfig,
} from '../types/store';
import {
  ensureDefaultStoreSetup,
  removeProduct,
  saveProduct,
  subscribeToAllOrders,
  updateOrderStatus,
  updateStoreConfig,
} from '../services/firestoreService';

interface AdminViewProps {
  user: User | null;
  products: Product[];
  config: StoreConfig;
  onBackToShop: () => void;
}

const MEN_SUBCATEGORIES = ['শার্ট', 'প্যান্ট', 'টি-শার্ট', 'গেঞ্জি', 'পাঞ্জাবি', 'জ্যাকেট', 'ঘড়ি', 'জুতা'];
const WOMEN_SUBCATEGORIES = ['বোরকা', 'থ্রি পিস', 'হিজাব', 'ওড়না', 'কুর্তি', 'শাড়ি', 'ব্যাগ'];
const ORDER_STATUSES: OrderStatus[] = [
  'Order Placed',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export default function AdminView({ user, products, config, onBackToShop }: AdminViewProps) {
  const [activeTab, setActiveTab] = useState<'orders' | 'products' | 'settings'>('orders');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [authError, setAuthError] = useState('');
  const [savingMsg, setSavingMsg] = useState('');

  // Product Form State
  const [editingId, setEditingId] = useState<string>('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<CategoryType>('men');
  const [subCategory, setSubCategory] = useState('শার্ট');
  const [price, setPrice] = useState('');
  const [discountPrice, setDiscountPrice] = useState('');
  const [stock, setStock] = useState('10');
  const [description, setDescription] = useState('');
  const [sizesInput, setSizesInput] = useState('M, L, XL');
  const [colorsInput, setColorsInput] = useState('ব্ল্যাক, হোয়াইট');
  const [imageSlots, setImageSlots] = useState<string[]>(['', '', '', '', '']);

  // Settings State
  const [settingsForm, setSettingsForm] = useState<StoreConfig>(config);

  useEffect(() => {
    setSettingsForm(config);
  }, [config]);

  useEffect(() => {
    if (!user) return;
    ensureDefaultStoreSetup().catch(() => {});
    const unsub = subscribeToAllOrders(setOrders);
    return () => unsub();
  }, [user]);

  const handleGoogleLogin = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      setAuthError(err?.message || 'লগইন করতে সমস্যা হয়েছে।');
    }
  };

  const resetProductForm = () => {
    setEditingId('');
    setName('');
    setCategory('men');
    setSubCategory('শার্ট');
    setPrice('');
    setDiscountPrice('');
    setStock('10');
    setDescription('');
    setSizesInput('M, L, XL');
    setColorsInput('ব্ল্যাক, হোয়াইট');
    setImageSlots(['', '', '', '', '']);
  };

  const handleEditProduct = (item: Product) => {
    setEditingId(item.id);
    setName(item.name);
    setCategory(item.category);
    setSubCategory(item.subCategory);
    setPrice(String(item.price));
    setDiscountPrice(item.discountPrice ? String(item.discountPrice) : '');
    setStock(String(item.stock));
    setDescription(item.description);
    setSizesInput(item.sizes.join(', '));
    setColorsInput(item.colors.join(', '));
    const slots = [0, 1, 2, 3, 4].map((idx) => item.images[idx] || '');
    setImageSlots(slots);
    setActiveTab('products');
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const validImages = imageSlots.map((s) => s.trim()).filter(Boolean);
    if (!name.trim() || !price || validImages.length === 0) {
      alert('পণ্যের নাম, দাম এবং কমপক্ষে ১টি ছবির লিংক দিন।');
      return;
    }

    const payload: Product = {
      id: editingId || `prod-${Date.now()}`,
      name: name.trim(),
      category,
      subCategory,
      price: Number(price),
      discountPrice: discountPrice ? Number(discountPrice) : undefined,
      stock: Number(stock) || 0,
      description: description.trim(),
      images: validImages,
      sizes: sizesInput.split(',').map((s) => s.trim()).filter(Boolean),
      colors: colorsInput.split(',').map((c) => c.trim()).filter(Boolean),
      featured: true,
    };

    await saveProduct(payload);
    resetProductForm();
    setSavingMsg('পণ্য সংরক্ষণ করা হয়েছে!');
    setTimeout(() => setSavingMsg(''), 3000);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateStoreConfig(settingsForm);
    setSavingMsg('স্টোর সেটিংস আপডেট হয়েছে!');
    setTimeout(() => setSavingMsg(''), 3000);
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[#FAF9F7] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-stone-200 rounded-2xl p-8 text-center shadow-sm">
          <p className="text-xs uppercase tracking-widest text-[#991B1B] font-semibold mb-2">
            Restricted Area
          </p>
          <h1 className="text-2xl font-bold text-stone-900 mb-2">shopping অ্যাডমিন প্যানেল</h1>
          <p className="text-sm text-stone-600 mb-6">
            স্টোর ম্যানেজ করতে অনুমোদিত Google অ্যাকাউন্ট দিয়ে লগইন করুন।
          </p>
          {authError && (
            <p className="text-xs text-red-600 bg-red-50 p-2.5 rounded-lg mb-4">{authError}</p>
          )}
          <button
            onClick={handleGoogleLogin}
            className="w-full py-3 px-4 bg-[#991B1B] text-white font-semibold rounded-xl hover:bg-red-900 transition mb-3"
          >
            Google দিয়ে লগইন করুন
          </button>
          <button
            onClick={onBackToShop}
            className="w-full py-2.5 px-4 border border-stone-300 text-stone-700 text-sm rounded-xl hover:bg-stone-50"
          >
            দোকানে ফিরে যান
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F7] pb-16">
      <header className="bg-white border-b border-stone-200 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-stone-900">shopping অ্যাডমিন</h1>
            <p className="text-xs text-stone-500">{user.email}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onBackToShop}
              className="px-3 py-1.5 text-xs font-medium border border-stone-300 rounded-lg hover:bg-stone-50"
            >
              স্টোর দেখুন
            </button>
            <button
              onClick={() => signOut(auth)}
              className="px-3 py-1.5 text-xs font-medium bg-stone-900 text-white rounded-lg"
            >
              লগআউট
            </button>
          </div>
        </div>
        <div className="max-w-6xl mx-auto px-4 flex gap-4 border-t border-stone-100">
          {(['orders', 'products', 'settings'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-2.5 text-sm font-semibold border-b-2 transition ${
                activeTab === tab
                  ? 'border-[#991B1B] text-[#991B1B]'
                  : 'border-transparent text-stone-500'
              }`}
            >
              {tab === 'orders' && `অর্ডারসমূহ (${orders.length})`}
              {tab === 'products' && `পণ্যসমূহ (${products.length})`}
              {tab === 'settings' && 'ডেলিভারি ও পেমেন্ট'}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-6">
        {savingMsg && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm rounded-xl">
            {savingMsg}
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="bg-white p-8 rounded-2xl border border-stone-200 text-center text-stone-500">
                এখনো কোনো অর্ডার আসেনি।
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-3"
                >
                  <div className="flex flex-wrap justify-between items-start gap-3">
                    <div>
                      <span className="font-mono-num text-xs font-bold px-2.5 py-1 bg-red-50 text-[#991B1B] rounded-md">
                        {order.trackingId}
                      </span>
                      <h3 className="font-bold text-stone-900 mt-1">
                        {order.customer.fullName} — {order.customer.phone}
                      </h3>
                      <p className="text-xs text-stone-600">{order.customer.address}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          updateOrderStatus(order.id, e.target.value as OrderStatus)
                        }
                        className="text-xs font-semibold border border-stone-300 rounded-lg px-2.5 py-1.5 bg-white"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="text-xs text-stone-700 bg-stone-50 p-3 rounded-xl space-y-1">
                    {order.items.map((it, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span>
                          {it.name} × {it.quantity}{' '}
                          {it.selectedSize ? `(${it.selectedSize})` : ''}
                        </span>
                        <span className="font-mono-num">৳{it.price * it.quantity}</span>
                      </div>
                    ))}
                    <div className="border-t border-stone-200 pt-1.5 mt-1.5 flex justify-between font-bold">
                      <span>
                        পেমেন্ট:{' '}
                        {order.paymentMethod === 'nagad'
                          ? `নগদ (${order.nagadSenderNumber || ''} / Trx: ${order.nagadTransactionId || ''})`
                          : 'Cash on Delivery'}
                      </span>
                      <span className="font-mono-num text-[#991B1B]">
                        মোট: ৳{order.totalAmount}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'products' && (
          <div className="grid md:grid-cols-2 gap-6">
            <form
              onSubmit={handleSaveProduct}
              className="bg-white p-5 rounded-2xl border border-stone-200 space-y-3"
            >
              <h2 className="font-bold text-lg text-stone-900">
                {editingId ? 'পণ্য এডিট করুন' : 'নতুন পণ্য যোগ করুন'}
              </h2>
              <input
                type="text"
                placeholder="পণ্যের নাম"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border border-stone-300 rounded-xl px-3 py-2 text-sm"
                required
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={category}
                  onChange={(e) => {
                    const cat = e.target.value as CategoryType;
                    setCategory(cat);
                    setSubCategory(cat === 'men' ? MEN_SUBCATEGORIES[0] : WOMEN_SUBCATEGORIES[0]);
                  }}
                  className="border border-stone-300 rounded-xl px-3 py-2 text-sm bg-white"
                >
                  <option value="men">ছেলেদের কালেকশন</option>
                  <option value="women">মেয়েদের কালেকশন</option>
                </select>
                <select
                  value={subCategory}
                  onChange={(e) => setSubCategory(e.target.value)}
                  className="border border-stone-300 rounded-xl px-3 py-2 text-sm bg-white"
                >
                  {(category === 'men' ? MEN_SUBCATEGORIES : WOMEN_SUBCATEGORIES).map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  placeholder="মূল দাম"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="border border-stone-300 rounded-xl px-3 py-2 text-sm"
                  required
                />
                <input
                  type="number"
                  placeholder="ছাড়ের দাম"
                  value={discountPrice}
                  onChange={(e) => setDiscountPrice(e.target.value)}
                  className="border border-stone-300 rounded-xl px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  placeholder="স্টক"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="border border-stone-300 rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <input
                type="text"
                placeholder="সাইজ (যেমন: M, L, XL)"
                value={sizesInput}
                onChange={(e) => setSizesInput(e.target.value)}
                className="w-full border border-stone-300 rounded-xl px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="কালার (যেমন: ব্ল্যাক, হোয়াইট)"
                value={colorsInput}
                onChange={(e) => setColorsInput(e.target.value)}
                className="w-full border border-stone-300 rounded-xl px-3 py-2 text-sm"
              />
              <textarea
                placeholder="পণ্যের বিবরণ"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className="w-full border border-stone-300 rounded-xl px-3 py-2 text-sm"
              />
              <div className="space-y-2">
                <p className="text-xs font-semibold text-stone-600">ছবির লিংক (সর্বোচ্চ ৫টি)</p>
                {imageSlots.map((url, i) => (
                  <input
                    key={i}
                    type="url"
                    placeholder={`ছবি ${i + 1} URL`}
                    value={url}
                    onChange={(e) => {
                      const next = [...imageSlots];
                      next[i] = e.target.value;
                      setImageSlots(next);
                    }}
                    className="w-full border border-stone-300 rounded-xl px-3 py-1.5 text-xs"
                  />
                ))}
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-[#991B1B] text-white text-sm font-semibold rounded-xl"
                >
                  {editingId ? 'আপডেট করুন' : 'পণ্য সেভ করুন'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetProductForm}
                    className="px-4 py-2.5 border border-stone-300 text-sm rounded-xl"
                  >
                    বাতিল
                  </button>
                )}
              </div>
            </form>

            <div className="space-y-3">
              {products.map((item) => (
                <div
                  key={item.id}
                  className="bg-white p-3.5 rounded-2xl border border-stone-200 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={item.images[0]}
                      alt={item.name}
                      className="w-14 h-14 object-cover rounded-xl bg-stone-100"
                    />
                    <div>
                      <p className="text-xs text-[#991B1B] font-semibold">
                        {item.category === 'men' ? 'ছেলেদের' : 'মেয়েদের'} • {item.subCategory}
                      </p>
                      <h3 className="font-bold text-sm text-stone-900">{item.name}</h3>
                      <p className="text-xs font-mono-num text-stone-600">
                        ৳{item.discountPrice || item.price}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => handleEditProduct(item)}
                      className="px-2.5 py-1.5 text-xs border border-stone-300 rounded-lg"
                    >
                      এডিট
                    </button>
                    <button
                      onClick={() => removeProduct(item.id)}
                      className="px-2.5 py-1.5 text-xs bg-red-50 text-red-700 rounded-lg"
                    >
                      ডিলিট
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <form
            onSubmit={handleSaveSettings}
            className="max-w-xl bg-white p-6 rounded-2xl border border-stone-200 space-y-4"
          >
            <h2 className="font-bold text-lg text-stone-900">ডেলিভারি জোন ও পেমেন্ট সেটিংস</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-stone-600 mb-1">ঢাকার ভেতরে চার্জ (৳)</label>
                <input
                  type="number"
                  value={settingsForm.deliveryZones.insideDhaka}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      deliveryZones: {
                        ...settingsForm.deliveryZones,
                        insideDhaka: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full border border-stone-300 rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-stone-600 mb-1">ঢাকার বাইরে চার্জ (৳)</label>
                <input
                  type="number"
                  value={settingsForm.deliveryZones.outsideDhaka}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      deliveryZones: {
                        ...settingsForm.deliveryZones,
                        outsideDhaka: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full border border-stone-300 rounded-xl px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-stone-600 mb-1">নগদ পার্সোনাল নম্বর</label>
              <input
                type="text"
                value={settingsForm.payment.nagadNumber}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    payment: { ...settingsForm.payment, nagadNumber: e.target.value },
                  })
                }
                className="w-full border border-stone-300 rounded-xl px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-stone-600 mb-1">সাপোর্ট WhatsApp নম্বর</label>
              <input
                type="text"
                value={settingsForm.supportWhatsapp}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, supportWhatsapp: e.target.value })
                }
                className="w-full border border-stone-300 rounded-xl px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-[#991B1B] text-white text-sm font-semibold rounded-xl"
            >
              সেটিংস সেভ করুন
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
