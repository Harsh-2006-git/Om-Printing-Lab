import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { AuthProviderType, UserRole } from '@/types/next-auth';
import { UserAddress } from '@/types';
import { getDb } from '@/lib/mongodb';

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string | null;
  image?: string;
  phone?: string;
  alternatePhone?: string;
  addresses?: UserAddress[];
  wishlist?: string[];
  role: UserRole;
  providers: AuthProviderType[];
  googleId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  image?: string;
  phone?: string;
  alternatePhone?: string;
  addresses: UserAddress[];
  wishlist: string[];
  role: UserRole;
  providers: AuthProviderType[];
  createdAt: string;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function toPublicUser(user: StoredUser): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image,
    phone: user.phone || '',
    alternatePhone: user.alternatePhone || '',
    addresses: Array.isArray(user.addresses) ? user.addresses : [],
    wishlist: Array.isArray(user.wishlist) ? user.wishlist : [],
    role: user.role,
    providers: user.providers,
    createdAt: user.createdAt,
  };
}

async function usersCollection() {
  const db = await getDb();
  return db.collection<StoredUser>('users');
}

export async function findUserByEmail(email: string): Promise<StoredUser | null> {
  const col = await usersCollection();
  return col.findOne({ email: normalizeEmail(email) }, { projection: { _id: 0 } });
}

export async function findUserById(id: string): Promise<StoredUser | null> {
  const col = await usersCollection();
  return col.findOne({ id }, { projection: { _id: 0 } });
}

export async function createCredentialsUser(params: {
  name: string;
  email: string;
  password: string;
  phone?: string;
}): Promise<PublicUser> {
  const name = params.name.trim();
  const email = normalizeEmail(params.email);

  if (!name || name.length < 2) {
    throw new Error('NAME_REQUIRED');
  }

  const col = await usersCollection();
  const existing = await col.findOne({ email });

  if (existing) {
    if (!existing.passwordHash && existing.providers.includes('google')) {
      throw new Error('EMAIL_LINKED_TO_GOOGLE');
    }
    throw new Error('EMAIL_EXISTS');
  }

  const passwordHash = await bcrypt.hash(params.password, 12);
  const now = new Date().toISOString();

  const newUser: StoredUser = {
    id: `usr_${crypto.randomUUID()}`,
    name,
    email,
    passwordHash,
    phone: params.phone?.trim() || '',
    alternatePhone: '',
    addresses: [],
    wishlist: [],
    role: 'user',
    providers: ['credentials'],
    createdAt: now,
    updatedAt: now,
  };

  try {
    await col.insertOne(newUser);
  } catch (err: unknown) {
    const code = (err as { code?: number })?.code;
    if (code === 11000) {
      throw new Error('EMAIL_EXISTS');
    }
    throw err;
  }

  return toPublicUser(newUser);
}

export async function verifyCredentialsUser(
  email: string,
  password: string
): Promise<StoredUser> {
  const col = await usersCollection();
  const user = await col.findOne({ email: normalizeEmail(email) }, { projection: { _id: 0 } });

  if (!user) {
    throw new Error('Invalid email or password.');
  }

  if (!user.passwordHash) {
    throw new Error('This account uses Google Sign-In. Please click "Continue with Google".');
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) {
    throw new Error('Invalid email or password.');
  }

  return user;
}

export async function upsertGoogleUser(params: {
  googleId: string;
  email: string;
  name?: string | null;
  image?: string | null;
}): Promise<PublicUser> {
  const email = normalizeEmail(params.email);
  const fallbackName = email.split('@')[0] || 'Om Frames Member';
  const displayName = params.name?.trim() || fallbackName;
  const col = await usersCollection();
  const now = new Date().toISOString();

  const existing = await col.findOne({ email }, { projection: { _id: 0 } });

  if (existing) {
    const updatedProviders = existing.providers.includes('google')
      ? existing.providers
      : [...existing.providers, 'google' as const];

    const updatedFields = {
      name: existing.name || displayName,
      image: params.image || existing.image,
      googleId: params.googleId,
      providers: updatedProviders,
      updatedAt: now,
    };

    await col.updateOne({ id: existing.id }, { $set: updatedFields });
    return toPublicUser({ ...existing, ...updatedFields });
  }

  const newUser: StoredUser = {
    id: `usr_${crypto.randomUUID()}`,
    name: displayName,
    email,
    passwordHash: null,
    image: params.image || undefined,
    phone: '',
    alternatePhone: '',
    addresses: [],
    wishlist: [],
    role: 'user',
    providers: ['google'],
    googleId: params.googleId,
    createdAt: now,
    updatedAt: now,
  };

  await col.insertOne(newUser);
  return toPublicUser(newUser);
}

export async function updateUserProfile(
  userId: string,
  patch: { name?: string; phone?: string; alternatePhone?: string }
): Promise<PublicUser | null> {
  const col = await usersCollection();
  const $set: Record<string, string> = { updatedAt: new Date().toISOString() };
  if (patch.name !== undefined) $set.name = patch.name.trim();
  if (patch.phone !== undefined) $set.phone = patch.phone.trim();
  if (patch.alternatePhone !== undefined) $set.alternatePhone = patch.alternatePhone.trim();

  const updated = await col.findOneAndUpdate(
    { id: userId },
    { $set },
    { returnDocument: 'after', projection: { _id: 0 } }
  );
  return updated ? toPublicUser(updated) : null;
}

export async function getUserAddresses(userId: string): Promise<UserAddress[]> {
  const user = await findUserById(userId);
  return Array.isArray(user?.addresses) ? user.addresses : [];
}

export async function addUserAddress(
  userId: string,
  input: Omit<UserAddress, 'id'>
): Promise<UserAddress[] | null> {
  const col = await usersCollection();
  const current = await col.findOne({ id: userId }, { projection: { _id: 0 } });
  if (!current) return null;

  const existingAddresses = Array.isArray(current.addresses) ? current.addresses : [];
  const shouldBeDefault = input.isDefault || existingAddresses.length === 0;

  const normalized = shouldBeDefault
    ? existingAddresses.map((addr) => ({ ...addr, isDefault: false }))
    : [...existingAddresses];

  const newAddress: UserAddress = {
    ...input,
    id: `addr_${crypto.randomUUID()}`,
    isDefault: shouldBeDefault,
  };

  const nextAddresses = [newAddress, ...normalized];
  await col.updateOne(
    { id: userId },
    {
      $set: {
        addresses: nextAddresses,
        phone: current.phone || input.phone,
        updatedAt: new Date().toISOString(),
      },
    }
  );
  return nextAddresses;
}

export async function updateUserAddress(
  userId: string,
  addressId: string,
  patch: Partial<Omit<UserAddress, 'id'>>
): Promise<UserAddress[] | null> {
  const col = await usersCollection();
  const current = await col.findOne({ id: userId }, { projection: { _id: 0 } });
  if (!current) return null;

  const existingAddresses = Array.isArray(current.addresses) ? current.addresses : [];
  if (!existingAddresses.some((a) => a.id === addressId)) return existingAddresses;

  let nextAddresses = existingAddresses.map((addr) => {
    if (addr.id !== addressId) {
      return patch.isDefault ? { ...addr, isDefault: false } : addr;
    }
    return {
      ...addr,
      ...patch,
      id: addr.id,
      isDefault: patch.isDefault !== undefined ? patch.isDefault : addr.isDefault,
    };
  });

  if (nextAddresses.length > 0 && !nextAddresses.some((a) => a.isDefault)) {
    nextAddresses = nextAddresses.map((a, i) => ({ ...a, isDefault: i === 0 }));
  }

  await col.updateOne(
    { id: userId },
    { $set: { addresses: nextAddresses, updatedAt: new Date().toISOString() } }
  );
  return nextAddresses;
}

export async function deleteUserAddress(
  userId: string,
  addressId: string
): Promise<UserAddress[] | null> {
  const col = await usersCollection();
  const current = await col.findOne({ id: userId }, { projection: { _id: 0 } });
  if (!current) return null;

  const existingAddresses = Array.isArray(current.addresses) ? current.addresses : [];
  let nextAddresses = existingAddresses.filter((a) => a.id !== addressId);

  if (nextAddresses.length > 0 && !nextAddresses.some((a) => a.isDefault)) {
    nextAddresses = nextAddresses.map((a, i) => ({ ...a, isDefault: i === 0 }));
  }

  await col.updateOne(
    { id: userId },
    { $set: { addresses: nextAddresses, updatedAt: new Date().toISOString() } }
  );
  return nextAddresses;
}

function normalizeWishlistIds(ids: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of ids) {
    const id = String(raw || '').trim();
    if (!id || id.length > 100 || seen.has(id)) continue;
    seen.add(id);
    result.push(id);
    if (result.length >= 100) break;
  }
  return result;
}

export async function getUserWishlist(userId: string): Promise<string[]> {
  const user = await findUserById(userId);
  return Array.isArray(user?.wishlist) ? normalizeWishlistIds(user.wishlist) : [];
}

export async function setUserWishlist(
  userId: string,
  productIds: string[]
): Promise<string[] | null> {
  const col = await usersCollection();
  const normalized = normalizeWishlistIds(productIds);
  const updated = await col.findOneAndUpdate(
    { id: userId },
    { $set: { wishlist: normalized, updatedAt: new Date().toISOString() } },
    { returnDocument: 'after', projection: { _id: 0, wishlist: 1 } }
  );
  if (!updated) return null;
  return Array.isArray(updated.wishlist) ? updated.wishlist : normalized;
}

export async function toggleUserWishlist(
  userId: string,
  productId: string
): Promise<{ wishlist: string[]; added: boolean } | null> {
  const cleanId = productId.trim();
  if (!cleanId) return null;
  const col = await usersCollection();
  const current = await col.findOne({ id: userId }, { projection: { _id: 0, wishlist: 1 } });
  if (!current) return null;

  const existing = Array.isArray(current.wishlist) ? normalizeWishlistIds(current.wishlist) : [];
  const exists = existing.includes(cleanId);
  const next = exists
    ? existing.filter((id) => id !== cleanId)
    : normalizeWishlistIds([cleanId, ...existing]);

  await col.updateOne(
    { id: userId },
    { $set: { wishlist: next, updatedAt: new Date().toISOString() } }
  );
  return { wishlist: next, added: !exists };
}
