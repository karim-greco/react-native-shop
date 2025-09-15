'use server';

import slugify from "slugify";

import { CategoriesWithProductsResponse } from "@/app/admin/categories/categories.types";
import { CreateCategorySchemaServer, UpdateCategorySchema } from "@/app/admin/categories/create-category.schema";
import { createClient } from "@/supabase/server";
import { revalidatePath } from "next/cache";
// CHANGED: remove unused import from zod

export const getCategoriesWithProducts = async (): Promise<CategoriesWithProductsResponse> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('category')
    // CHANGED: correct select to pull category + nested products
    .select(', products:product()')
    .returns<CategoriesWithProductsResponse>();

  if (error) throw new Error(`Error fetching categories: ${error.message}`);

  return data || [];
};

export const imageUploadHandler = async (formData: FormData) => {
  if (!formData) return;

  const fileEntry = formData.get('file');

  if (!(fileEntry instanceof File)) throw new Error('Expected a file');

  const fileName = fileEntry.name;
  const supabase = await createClient();

  try {
    // CHANGED: avoid shadowing data, use named result
    const uploadRes = await supabase.storage
      .from('app-images')
      .upload(fileName, fileEntry, {
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadRes.error) {
      console.error('Error uploading image:', uploadRes.error);
      throw new Error('Error uploading image');
    }

    // CHANGED: use the path returned from upload to build a public URL
    const { data: publicUrlData } = await supabase.storage
      .from('app-images')
      .getPublicUrl(uploadRes.data.path);

    return publicUrlData.publicUrl;
  } catch (error) {
    console.error('Error uploading image:', error);
    throw new Error('Error uploading image');
  }
};

export const createCategory = async ({
  imageUrl,
  name
}: CreateCategorySchemaServer) => {
  const slug = slugify(name, { lower: true });
  const supabase = await createClient();

  const { data, error } = await supabase.from('category').insert({
    name,
    imageUrl,
    slug,
  });

  if (error) throw new Error(`Error creating category: ${error.message}`);

  revalidatePath('/admin/categories');

  return data;
};

export const updateCategory = async ({
  imageUrl,
  name,
  slug,
}: UpdateCategorySchema) => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('category')
    .update({ name, imageUrl })
    .match({ slug });

  if (error) throw new Error(`Error updating category: ${error.message}`);

  revalidatePath('/admin/categories');

  return data;
};

export const deleteCategory = async (id: number) => {
  const supabase = await createClient();
  const { error } = await supabase.from('category').delete().match({ id });

  if (error) throw new Error(`Error deleting category: ${error.message}`);

  revalidatePath('/admin/categories');
};

export const getCategoryData = async () => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('category')
    .select('name, products:product(id)');

  if (error) throw new Error(`Error fetching category data: ${error.message}`);

  // CHANGED: guard for null data
  const categoryData = (data ?? []).map(
    (category: { name: string; products: { id: number }[] }) => ({
      name: category.name,
      products: category.products.length,
    })
  );

  return categoryData;
};