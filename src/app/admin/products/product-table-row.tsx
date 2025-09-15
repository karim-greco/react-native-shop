'use client';
import { Dispatch, Key, SetStateAction } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import Image from 'next/image';

import { Button } from '@/components/ui/button';
import { TableRow, TableCell } from '@/components/ui/table';
import { ProductWithCategory } from '@/app/admin/products/products.types';
import { CreateOrUpdateProductSchema } from '@/app/admin/products/schema';
import { StaticImport } from 'next/dist/shared/lib/get-img-props';

type ProductDraft = CreateOrUpdateProductSchema & { id? : number };

type Props = {
  product: ProductWithCategory;
  setIsProductModalOpen: Dispatch<SetStateAction<boolean>>;
  setCurrentProduct: Dispatch<
    SetStateAction<ProductDraft | null>
  >;
  setIsDeleteModalOpen: Dispatch<SetStateAction<boolean>>;
};

export const ProductTableRow = ({
  product,
  setIsProductModalOpen,
  setCurrentProduct,
  setIsDeleteModalOpen,
}: Props) => {
  const handleEditClick = (product: CreateOrUpdateProductSchema) => {
    setCurrentProduct({
      title: product.title,
      category: product.category,
      price: product.price,
      maxQuantity: product.maxQuantity,
      heroImage: product.heroImage,
      images: product.images,
      slug: product.slug,
      intent: 'update',
    });
    setIsProductModalOpen(true);
  };

  return (
    <TableRow key={product.id}>
      <TableCell>{product.title}</TableCell>
      <TableCell>{product.category.name}</TableCell>
      <TableCell>{product.price}</TableCell>
      <TableCell>{product.maxQuantity}</TableCell>
      <TableCell>
        {product.heroImage && (
          <Image
            width={40}
            height={40}
            src={product.heroImage}
            alt='Hero'
            className='w-10 h-10 object-cover'
          />
        )}
      </TableCell>
      <TableCell>
        {product.imagesUrl.map((url: string | StaticImport, index: Key | null | undefined) => (
          <Image
            width={40}
            height={40}
            key={index}
            src={url}
            alt={`Product ${index}`}
            className='w-10 h-10 object-cover inline-block mr-1'
          />
        ))}
      </TableCell>
      <TableCell>
        <Button
          variant='ghost'
          size='icon'
          onClick={() =>
            handleEditClick({
              title: product.title,
              category: product.category.id.toString(),
              price: product.price?.toString() ?? '',
              maxQuantity: product.maxQuantity.toString(),
              images: [],
              slug: product.slug,
              intent: 'update',
              heroImage: undefined
            })
          }
        >
          <Pencil className='h-4 w-4' />
        </Button>
        <Button 
          variant='ghost'
          size='icon'
          onClick={() => {
            setCurrentProduct({
              id: product.id,
              title: product.title,
              category: product.category.id.toString(),
              price: product.price?.toString() ?? '',
              maxQuantity: product.maxQuantity.toString(),
              images: [],
              slug: product.slug,
              intent: 'update',
              heroImage: undefined
            });
            setIsDeleteModalOpen(true);
          }}
        >
          <Trash2
            className='h-4 w-4'
            onClick={() => setIsDeleteModalOpen(true)}
          />
        </Button>
      </TableCell>
    </TableRow>
  );
};