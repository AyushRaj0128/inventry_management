import { Product } from '../models/Product';
import { Order } from '../models/Order';
import { User } from '../models/User';
import { createOrder } from '../services/orderService';

const products = [
  {
    sku: 'SCAN-100',
    name: 'Wireless Barcode Scanner',
    description: 'Bluetooth scanner for receiving and packing stations.',
    priceCents: 15999,
    stockQuantity: 25,
    category: 'Hardware',
    active: true
  },
  {
    sku: 'LABEL-200',
    name: 'Thermal Label Rolls',
    description: '4 x 6 inch direct thermal shipping labels.',
    priceCents: 2499,
    stockQuantity: 6,
    category: 'Supplies',
    active: true
  },
  {
    sku: 'SCALE-300',
    name: 'Packing Desk Scale',
    description: 'Compact parcel scale for shipping prep.',
    priceCents: 8950,
    stockQuantity: 12,
    category: 'Hardware',
    active: true
  },
  {
    sku: 'BOX-400',
    name: 'Shipping Box Small',
    description: 'Single-wall corrugated boxes for small items.',
    priceCents: 125,
    stockQuantity: 200,
    category: 'Packaging',
    active: true
  },
  {
    sku: 'BOX-500',
    name: 'Shipping Box Large',
    description: 'Large corrugated cartons for bulk orders.',
    priceCents: 225,
    stockQuantity: 150,
    category: 'Packaging',
    active: true
  },
  {
    sku: 'TAPE-600',
    name: 'Packing Tape',
    description: 'Clear high-tack carton sealing tape.',
    priceCents: 399,
    stockQuantity: 80,
    category: 'Supplies',
    active: true
  },
  {
    sku: 'PRINT-700',
    name: 'Label Printer',
    description: 'Network thermal printer for shipping labels.',
    priceCents: 22999,
    stockQuantity: 8,
    category: 'Hardware',
    active: true
  },
  {
    sku: 'GLOVE-800',
    name: 'Warehouse Gloves',
    description: 'Grip gloves for warehouse handling.',
    priceCents: 799,
    stockQuantity: 45,
    category: 'Safety',
    active: true
  },
  {
    sku: 'BIN-900',
    name: 'Storage Bin',
    description: 'Stackable blue inventory bin.',
    priceCents: 1299,
    stockQuantity: 3,
    category: 'Storage',
    active: true
  },
  {
    sku: 'OLD-100',
    name: 'Legacy Hand Scanner',
    description: 'Retired scanner kept for historical inventory records.',
    priceCents: 9999,
    stockQuantity: 10,
    category: 'Hardware',
    active: false
  }
];

export async function clearDatabase() {
  await Promise.all([Order.deleteMany({}), Product.deleteMany({}), User.deleteMany({})]);
}

export async function seedDatabase({ createSampleOrders = true } = {}) {
  await clearDatabase();

  await User.create({
    name: 'StockFlow Admin',
    email: 'admin@stockflow.local',
    role: 'admin'
  });

  const createdProducts = await Product.create(products);
  const bySku = new Map(createdProducts.map((product) => [product.sku, product]));

  if (createSampleOrders) {
    await createOrder({
      customerName: 'Northwind Traders',
      customerEmail: 'buyer@northwind.example',
      items: [{ productId: bySku.get('SCAN-100')!._id.toString(), quantity: 2 }]
    });
    await createOrder({
      customerName: 'Blue Peak Retail',
      customerEmail: 'ops@bluepeak.example',
      items: [
        { productId: bySku.get('BOX-400')!._id.toString(), quantity: 20 },
        { productId: bySku.get('TAPE-600')!._id.toString(), quantity: 5 }
      ]
    });
    await createOrder({
      customerName: 'Harbor Supply Co',
      customerEmail: 'orders@harborsupply.example',
      items: [{ productId: bySku.get('LABEL-200')!._id.toString(), quantity: 1 }]
    });
    await createOrder({
      customerName: 'Metro Fulfillment',
      customerEmail: 'team@metrofill.example',
      items: [{ productId: bySku.get('PRINT-700')!._id.toString(), quantity: 1 }]
    });
    await createOrder({
      customerName: 'Summit Warehouse',
      customerEmail: 'receiving@summit.example',
      items: [
        { productId: bySku.get('SCALE-300')!._id.toString(), quantity: 1 },
        { productId: bySku.get('GLOVE-800')!._id.toString(), quantity: 2 }
      ]
    });
  }

  return {
    products: await Product.find().sort({ sku: 1 }),
    orders: await Order.find().sort({ createdAt: -1 })
  };
}
