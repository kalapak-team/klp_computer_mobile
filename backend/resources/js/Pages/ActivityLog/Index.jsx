import React from 'react';
import AdminLayout from '../../Components/Layout/AdminLayout';
import Pagination from '../../Components/UI/Pagination';
import { Table, TableHead, TableHeader, TableBody, TableRow, TableCell } from '../../Components/UI/Table';

export default function Index({ auth, logs }) {
  return (
    <AdminLayout user={auth?.user}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Activity Log</h1>
        <p className="text-sm text-gray-500 mt-1">Track all admin actions and system events</p>
      </div>
      <Table>
        <TableHead>
          <TableHeader>User</TableHeader>
          <TableHeader>Action</TableHeader>
          <TableHeader>Subject</TableHeader>
          <TableHeader>IP Address</TableHeader>
          <TableHeader>Date</TableHeader>
        </TableHead>
        <TableBody>
          {logs?.data?.map((log) => (
            <TableRow key={log.id}>
              <TableCell className="font-medium">{log.user?.name || 'System'}</TableCell>
              <TableCell><span className="px-2 py-1 bg-gray-100 rounded text-xs font-medium">{log.action}</span></TableCell>
              <TableCell className="text-gray-600">{log.subject_type ? `${log.subject_type} #${log.subject_id}` : '—'}</TableCell>
              <TableCell className="text-gray-500 font-mono text-xs">{log.ip_address}</TableCell>
              <TableCell className="text-gray-500">{new Date(log.created_at).toLocaleString()}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Pagination links={logs?.links} />
    </AdminLayout>
  );
}
