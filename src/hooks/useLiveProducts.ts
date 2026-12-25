'use client';

import { useEffect, useState } from 'react';
import { LiveProduct, toCatalogCardProduct } from '@/lib/productsClient';
import { SearchCatalogProduct } from '@/data/catalogSearch';

export function useLiveProducts() {
  const [rawProducts, setRawProducts] = useState<LiveProduct[]>([]);
  const [catalogProducts, setCatalogProducts] = useState<SearchCatalogProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/products', { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) throw new Error('Failed to load products');
        const data = await res.json();
        const list: LiveProduct[] = Array.isArray(data.products) ? data.products : [];
        if (!active) return;
        setRawProducts(list);
        setCatalogProducts(list.map(toCatalogCardProduct));
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load products');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { rawProducts, catalogProducts, isLoading, error };
}
