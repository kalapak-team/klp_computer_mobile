import React from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '../../Components/Layout/AdminLayout';
import Badge from '../../Components/UI/Badge';
import Pagination from '../../Components/UI/Pagination';
import { Table, TableHead, TableHeader, TableBody, TableRow, TableCell } from '../../Components/UI/Table';

export default function Index({ auth, reviews }) {
  return (
    <AdminLayout user={auth?.user}>
      <div className="mb-6"><h1 className="text-2xl font-bold text-gray-900">Reviews</h1></div>
      <Table>
        <TableHead>
          <TableHeader>Product</TableHeader>
          <TableHeader>Customer</TableHeader>
          <TableHeader>Rating</TableHeader>
          <TableHeader>Comment</TableHeader>
          <TableHeader>Status</TableHeader>
          <TableHeader>Date</TableHeader>
          <TableHeader>Actions</TableHeader>
        </TableHead>
        <TableBody>
          {reviews?.data?.map((review) => (
            <TableRow key={review.id}>
              <TableCell className="font-medium">{review.product?.name}</TableCell>
              <TableCell>{review.user?.name}</TableCell>
              <TableCell><span className="text-yellow-500">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span></TableCell>
              <TableCell><p className="max-w-xs truncate text-gray-600">{review.comment}</p></TableCell>
              <TableCell><Badge variant={review.is_approved ? 'success' : 'warning'}>{review.is_approved ? 'Approved' : 'Pending'}</Badge></TableCell>
              <TableCell className="text-gray-500">{new Date(review.created_at).toLocaleDateString()}</TableCell>
              <TableCell>
                <div className="flex space-x-2">
                  {!review.is_approved && <button onClick={() => router.put(`/admin/reviews/${review.id}/approve`)} className="text-green-600 text-sm">Approve</button>}
                  <button onClick={() => { if(confirm('Delete?')) router.delete(`/admin/reviews/${review.id}`); }} className="text-red-600 text-sm">Delete</button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Pagination links={reviews?.links} />
    </AdminLayout>
  );
}
