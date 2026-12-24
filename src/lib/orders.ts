import { Order, OrderStatus } from '@/types';
import { getDb } from '@/lib/mongodb';

async function ordersCollection() {
  const db = await getDb();
  return db.collection<Order>('orders');
}

export async function createOrderRecord(order: Order): Promise<Order> {
  const col = await ordersCollection();
  await col.insertOne({ ...order });
  return order;
}

export async function getAllOrders(): Promise<Order[]> {
  const col = await ordersCollection();
  return col
    .find({}, { projection: { _id: 0 } })
    .sort({ createdAt: -1, date: -1 })
    .toArray();
}

export async function getOrdersForUser(params: {
  userId: string;
  email?: string | null;
}): Promise<Order[]> {
  const col = await ordersCollection();
  const normalizedEmail = (params.email || '').trim().toLowerCase();

  const filter = normalizedEmail
    ? { $or: [{ userId: params.userId }, { 'customer.email': normalizedEmail }] }
    : { userId: params.userId };

  return col
    .find(filter, { projection: { _id: 0 } })
    .sort({ createdAt: -1, date: -1 })
    .toArray();
}

export async function getOrderById(orderId: string): Promise<Order | null> {
  const col = await ordersCollection();
  return col.findOne({ id: orderId }, { projection: { _id: 0 } });
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus
): Promise<Order | null> {
  const col = await ordersCollection();
  const updated = await col.findOneAndUpdate(
    { id: orderId },
    { $set: { status } },
    { returnDocument: 'after', projection: { _id: 0 } }
  );
  return updated ?? null;
}
