'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import type { Allergen, Category, Product } from '@/lib/types';
import { createClient } from '@/lib/supabase/client';
import { allergenLabels } from '@/lib/labels';
import { parseReaisToCents } from '@/lib/order';
import { createProduct, updateProduct } from '@/lib/actions/products';

const schema = z
  .object({
    name: z.string().trim().min(2, 'Informe o nome'),
    price: z.string().trim().min(1, 'Informe o preço'),
    category_id: z.string().min(1, 'Selecione a categoria'),
  })
  .superRefine((d, ctx) => {
    if (parseReaisToCents(d.price) === null)
      ctx.addIssue({ code: 'custom', path: ['price'], message: 'Preço inválido' });
  });

const allergenKeys = Object.keys(allergenLabels) as Allergen[];

const centsToInput = (cents: number) =>
  (cents / 100).toFixed(2).replace('.', ',');

type Props = {
  categories: Category[];
  product?: Product;
};

export function ProductForm({ categories, product }: Props) {
  const router = useRouter();
  const editing = Boolean(product);

  const [name, setName] = useState(product?.name ?? '');
  const [description, setDescription] = useState(product?.description ?? '');
  const [price, setPrice] = useState(
    product ? centsToInput(product.price_cents) : '',
  );
  const [categoryId, setCategoryId] = useState(
    product?.category_id ?? categories[0]?.id ?? '',
  );
  const [spicy, setSpicy] = useState(product?.spicy ?? false);
  const [vegetarian, setVegetarian] = useState(product?.vegetarian ?? false);
  const [vegan, setVegan] = useState(product?.vegan ?? false);
  const [allergens, setAllergens] = useState<Allergen[]>(
    product?.allergens ?? [],
  );
  const [isAvailable, setIsAvailable] = useState(product?.is_available ?? true);
  const [isFeatured, setIsFeatured] = useState(product?.is_featured ?? false);
  const [imageUrl, setImageUrl] = useState<string | null>(
    product?.image_url ?? null,
  );

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Vegano implica vegetariano.
  const toggleVegan = (value: boolean) => {
    setVegan(value);
    if (value) setVegetarian(true);
  };

  const toggleAllergen = (key: Allergen) =>
    setAllergens((prev) =>
      prev.includes(key) ? prev.filter((a) => a !== key) : [...prev, key],
    );

  const handleFile = async (file: File) => {
    setUploading(true);
    setFormError(null);
    const supabase = createClient();
    const ext = file.name.split('.').pop() ?? 'jpg';
    const path = `${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage
      .from('product-images')
      .upload(path, file, { cacheControl: '3600', upsert: false });
    if (error) {
      setFormError('Não foi possível enviar a imagem.');
      setUploading(false);
      return;
    }
    const { data } = supabase.storage.from('product-images').getPublicUrl(path);
    setImageUrl(data.publicUrl);
    setUploading(false);
  };

  const handleSubmit = async () => {
    const parsed = schema.safeParse({ name, price, category_id: categoryId });
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0]);
        if (!errs[key]) errs[key] = issue.message;
      }
      setErrors(errs);
      return;
    }
    setErrors({});
    setBusy(true);
    setFormError(null);

    const input = {
      name,
      description,
      priceCents: parseReaisToCents(price) ?? 0,
      category_id: categoryId,
      spicy,
      vegetarian,
      vegan,
      allergens,
      is_featured: isFeatured,
      is_available: isAvailable,
      image_url: imageUrl,
    };

    const res = editing
      ? await updateProduct(product!.id, input)
      : await createProduct(input);

    setBusy(false);
    if (!res.ok) {
      setFormError(res.error ?? 'Ocorreu um erro.');
      return;
    }
    router.push('/admin/produtos');
    router.refresh();
  };

  const inputClass =
    'w-full border-b border-line bg-transparent py-2 text-ink placeholder:text-muted focus:border-river focus:outline-none';

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit();
      }}
      className="max-w-2xl space-y-8"
    >
      <div>
        <label htmlFor="name" className="mb-1 block text-sm text-ink">
          Nome
        </label>
        <input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputClass}
        />
        {errors.name && <p className="mt-1 text-xs text-urucum">{errors.name}</p>}
      </div>

      <div>
        <label htmlFor="description" className="mb-1 block text-sm text-ink">
          Descrição
        </label>
        <textarea
          id="description"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className={`${inputClass} resize-none`}
        />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="price" className="mb-1 block text-sm text-ink">
            Preço (R$)
          </label>
          <input
            id="price"
            inputMode="decimal"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Ex.: 58,00"
            className={inputClass}
          />
          {errors.price && (
            <p className="mt-1 text-xs text-urucum">{errors.price}</p>
          )}
        </div>

        <div>
          <label htmlFor="category" className="mb-1 block text-sm text-ink">
            Categoria
          </label>
          <select
            id="category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className={`${inputClass} appearance-none`}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {errors.category_id && (
            <p className="mt-1 text-xs text-urucum">{errors.category_id}</p>
          )}
        </div>
      </div>

      {/* Imagem */}
      <div>
        <span className="mb-2 block text-sm text-ink">Imagem</span>
        <div className="flex items-center gap-4">
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageUrl}
              alt="Pré-visualização"
              className="h-20 w-20 rounded-lg object-cover"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-lg border border-dashed border-line text-xs text-muted">
              Sem foto
            </div>
          )}
          <div className="space-y-2">
            <input
              id="image"
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFile(file);
              }}
              className="block text-sm text-muted file:mr-3 file:rounded-full file:border-0 file:bg-river file:px-4 file:py-2 file:text-sm file:text-paper"
            />
            {uploading && <p className="text-xs text-muted">Enviando…</p>}
            {imageUrl && !uploading && (
              <button
                type="button"
                onClick={() => setImageUrl(null)}
                className="text-xs text-urucum hover:underline"
              >
                Remover imagem
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Características */}
      <fieldset>
        <legend className="mb-2 text-sm text-ink">Características</legend>
        <div className="flex flex-wrap gap-4 text-sm text-ink">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={spicy}
              onChange={(e) => setSpicy(e.target.checked)}
            />
            Picante
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={vegetarian}
              disabled={vegan}
              onChange={(e) => setVegetarian(e.target.checked)}
            />
            Vegetariano
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={vegan}
              onChange={(e) => toggleVegan(e.target.checked)}
            />
            Vegano
          </label>
        </div>
      </fieldset>

      {/* Alérgenos */}
      <fieldset>
        <legend className="mb-2 text-sm text-ink">Alérgenos</legend>
        <div className="flex flex-wrap gap-4 text-sm text-ink">
          {allergenKeys.map((key) => (
            <label key={key} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={allergens.includes(key)}
                onChange={() => toggleAllergen(key)}
              />
              {allergenLabels[key]}
            </label>
          ))}
        </div>
      </fieldset>

      {/* Estado */}
      <fieldset>
        <legend className="mb-2 text-sm text-ink">Exibição</legend>
        <div className="flex flex-wrap gap-4 text-sm text-ink">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isAvailable}
              onChange={(e) => setIsAvailable(e.target.checked)}
            />
            Disponível
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
            />
            Em destaque
          </label>
        </div>
      </fieldset>

      {formError && (
        <p role="alert" className="text-sm text-urucum">
          {formError}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={busy || uploading}
          className="rounded-full bg-river px-6 py-3 text-paper transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {editing ? 'Salvar alterações' : 'Criar produto'}
        </button>
        <button
          type="button"
          onClick={() => router.push('/admin/produtos')}
          className="rounded-full border border-line px-6 py-3 text-ink transition-colors hover:border-river"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}
