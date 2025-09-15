//./src/app/admin/orders/page-component.tsx

'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import Image from 'next/image';

import { Button } from '@/components/ui/button';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

import { updateOrderStatus } from '@/actions/orders';

const statusOptions = ['Pending', 'Shipped', 'InTransit', 'Completed'];

// Ensure OrdersWithProducts is correctly typed as an array of orders with id, order_items, user, etc.
type Order = {
  id: number;
  created_at: string;
  status: string;
  slug: string;
  totalPrice: number;
  order_items: {
    product: ProductLite;
  }[];
  user?: {
    email?: string;
  };
};

type OrdersWithProducts = Order[];

type Props = {
  ordersWithProducts: OrdersWithProducts;
};

// CHANGED: fix local type (remove number & { ... })
type ProductLite = {
  category: number;
  created_at: string;
  heroImage: string;
  id: number;
  imagesUrl: string[];
  maxQuantity: number;
  price: number;
  slug: string;
  title: string;
};

type OrderedProducts = {
  order_id: number;
  product: ProductLite;
}[];

export default function PageComponent({ ordersWithProducts }: Props) {
  const [selectedProducts, setSelectedProducts] = useState<OrderedProducts>([]);

  const openProductModal = (products: OrderedProducts) => () =>
    setSelectedProducts(products);

  const orderedProducts: OrderedProducts = ordersWithProducts.flatMap((order) =>
    order.order_items.map((item) => ({
      order_id: order.id,
      
      product: item.product,
    }))
  );

  const handleStatusChange = async (orderId: number, status: string) => {
    await updateOrderStatus(orderId, status);
  };

  return (
    <div className='container mx-auto p-6'>
      <h1 className='text-2xl font-bold mb-6'>Orders Management Dashboard</h1>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Created At</TableHead>
            <TableHead>Status</TableHead>
            {/* <TableHead>Description</TableHead> */}
            <TableHead>User</TableHead>
            <TableHead>Slug</TableHead>
            <TableHead>Total Price</TableHead>
            <TableHead>Products</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {ordersWithProducts.map((order) => (
            <TableRow key={order.id}>
              <TableCell>{order.id}</TableCell>
              <TableCell>
                {format(new Date(order.created_at), 'MMM dd, yyyy')}
              </TableCell>
              <TableCell>
                <Select
                  onValueChange={(value) => handleStatusChange(order.id, value)}
                  defaultValue={order.status}
                >
                  <SelectTrigger className='w-[120px]'>
                    <SelectValue>{order.status}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {statusOptions.map((status) => (
                      <SelectItem key={status} value={status}>
                        {status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </TableCell>
              {/* <TableCell>{order.description || 'No Description'}</TableCell> */}
              {/* CHANGED: remove ts-ignore; use optional chaining */}
              <TableCell>{order.user?.email ?? 'Unknown'}</TableCell>
              <TableCell>{order.slug}</TableCell>
              <TableCell>$ {order.totalPrice.toFixed(2)}</TableCell>
              <TableCell>
                {order.order_items.length} item
                {order.order_items.length > 1 ? 's' : ''}
              </TableCell>
              <TableCell>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      variant='outline'
                      size='sm'
                      onClick={openProductModal(
                        orderedProducts.filter(
                          (item) => item.order_id === order.id
                        ) as OrderedProducts
                      )}
                    >
                      View Products
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Order Products</DialogTitle>
                    </DialogHeader>

                    <div className='mt-4'>
                      {selectedProducts.map(({ product }, index) => (
                        <div
                          key={index}
                          className='mr-2 mb-2 flex items-center space-x-2'
                        >
                          <Image
                            className='w-16 h-16 object-cover rounded'
                            src={product.heroImage}
                            alt={product.title}
                            width={64}
                            height={64}
                          />
                          <div className='flex flex-col'>
                            <span className='font-semibold'>{product.title}</span>
                            <span className='text-gray-600'>
                              $ {product.price.toFixed(2)}
                            </span>
                            <span className='text-sm text-gray-500'>
                              Available Quantity: {product.maxQuantity}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </DialogContent>
                </Dialog>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}