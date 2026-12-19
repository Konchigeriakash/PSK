import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatINR(value) {
  const num = Number(value ?? 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export const OIL_CATEGORIES = [
  { value: 'GROUNDNUT', label: 'Groundnut Oil', short: 'Groundnut', method: 'Vagai Wood Ghani · <42°C', use: 'Everyday sautéing & deep frying' },
  { value: 'COCONUT', label: 'Coconut Oil', short: 'Coconut', method: 'Sun-Dried Copra Press', use: 'Cooking, baking & topical care' },
  { value: 'SESAME', label: 'Sesame Oil', short: 'Sesame', method: 'Stone & Wood Press + Palm Jaggery', use: 'Traditional tempering & dressings' },
  { value: 'MUSTARD', label: 'Mustard Oil', short: 'Mustard', method: 'Single-Pass Cold Extraction', use: 'Pickling & high-heat tadka' },
  { value: 'SUNFLOWER', label: 'Sunflower Oil', short: 'Sunflower', method: 'Cold-Pressed Hulled Kernel', use: 'Light neutral everyday cooking' },
  { value: 'OTHER', label: 'Other Oils', short: 'Specialty', method: 'Small-Batch Wood Press', use: 'Artisanal regional culinary blends' },
];

export const ORDER_STATUS_META = {
  PLACED: { label: 'Placed', badgeVariant: 'warning', step: 1 },
  CONFIRMED: { label: 'Confirmed', badgeVariant: 'info', step: 2 },
  PACKED: { label: 'Packed', badgeVariant: 'orange', step: 3 },
  SHIPPED: { label: 'Shipped', badgeVariant: 'teal', step: 4 },
  DELIVERED: { label: 'Delivered', badgeVariant: 'success', step: 5 },
  CANCELLED: { label: 'Cancelled', badgeVariant: 'error', step: 0 },
};

export const STORE_INFO = {
  name: 'Parvati Shankar Cold Pressed Edible Oil Unit',
  shortName: 'Parvati Shankar Oils',
  address: 'Adur Market Rd, near Q7G2+C7M, Adur, Karnataka 581101',
  phoneDisplay: '+91 9663136842',
  phoneRaw: '919663136842',
  email: 'shrisk1975@gmail.com',
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=Q7G2%2BC7M+Adur+Karnataka',
};

export const isLocalReview = typeof window !== 'undefined' && ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);

export function getStoreWhatsAppLink(message) {
  const text = encodeURIComponent(message);
  return isLocalReview ? `/whatsapp-preview?text=${text}` : `https://wa.me/${STORE_INFO.phoneRaw}?text=${text}`;
}

export function getWhatsAppOrderLink(order) {
  const itemsText = order.items.map((item) =>
    `- ${item.productName} (${item.productUnit}) x ${item.quantity} (₹${item.subtotal.toFixed(2)})`
  ).join('\n');

  const message = `Hello Parvati Shankar Oils, I would like to place an order.

*Order Summary:*
Order ID: #${order.id}
Date: ${new Date(order.createdAt).toLocaleDateString()}

*Items:*
${itemsText}

*Total Amount:* ₹${order.totalAmount.toFixed(2)}
*Payment Mode:* ${order.paymentMode === 'COD' ? 'Cash on Delivery (COD)' : 'Razorpay Online'}

*Delivery Address:*
${order.deliveryAddress}

*Customer Contact:*
${order.phone}

Thank you!`;

  return getStoreWhatsAppLink(message);
}
