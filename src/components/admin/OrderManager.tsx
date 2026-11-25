'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ShoppingBag,
  Truck,
  CheckCircle2,
  Clock,
  XCircle,
  Eye,
  Trash2,
  Search,
  Filter,
  Check,
  X,
  AlertTriangle,
  Send,
  MapPin,
  Calendar,
  DollarSign,
  User,
  Phone,
  Package,
} from 'lucide-react';
import { updateOrderStatusAdmin, updateOrderTracking, deleteOrder } from '@/app/actions/admin';

export interface AdminOrderItem {
  id: string;
  product_title: string;
  product_size: string;
  price_at_purchase: number;
  quantity: number;
}

export interface AdminOrder {
  id: string;
  order_number: string | null;
  total_amount: number;
  shipping_cost: number;
  shipping_courier: string | null;
  shipping_service: string | null;
  tracking_number: string | null;
  status: string;
  payment_token: string | null;
  created_at: string;
  user_id: string | null;
  profiles?: {
    full_name: string | null;
    phone: string | null;
  } | null;
  order_items?: AdminOrderItem[];
}

interface OrderManagerProps {
  initialOrders: AdminOrder[];
}

export default function OrderManager({ initialOrders }: OrderManagerProps) {
  const router = useRouter();

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modals state
  const [detailOrder, setDetailOrder] = useState<AdminOrder | null>(null);
  const [trackingModalOrder, setTrackingModalOrder] = useState<AdminOrder | null>(null);
  const [deleteOrderTarget, setDeleteOrderTarget] = useState<AdminOrder | null>(null);

  // Form states
  const [courierInput, setCourierInput] = useState('');
  const [trackingInput, setTrackingInput] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // Filter orders
  const filteredOrders = initialOrders.filter((o) => {
    const matchesSearch =
      o.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (o.profiles?.full_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (o.tracking_number || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (o.shipping_courier || '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === 'ALL' || o.status?.toUpperCase() === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Status Badge Component
  const getStatusBadge = (status: string) => {
    switch (status?.toUpperCase()) {
      case 'PAID':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono font-bold uppercase">
            <CheckCircle2 className="w-3 h-3" />
            Paid
          </span>
        );
      case 'SHIPPED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-400 text-[10px] font-mono font-bold uppercase">
            <Truck className="w-3 h-3" />
            Shipped
          </span>
        );
      case 'PROCESSING':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#D97706]/15 border border-[#D97706]/35 text-[#D97706] text-[10px] font-mono font-bold uppercase">
            <Clock className="w-3 h-3" />
            Processing
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-500/10 border border-red-500/30 text-red-400 text-[10px] font-mono font-bold uppercase">
            <XCircle className="w-3 h-3" />
            Cancelled
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-zinc-800 border border-zinc-700 text-[#F4EBD9]/60 text-[10px] font-mono uppercase">
            <Clock className="w-3 h-3" />
            Pending Payment
          </span>
        );
    }
  };

  // Quick Change Status
  const handleQuickStatusChange = async (orderId: string, newStatus: string) => {
    setActionLoading(true);
    try {
      const res = await updateOrderStatusAdmin(orderId, newStatus);
      if (res.error) throw new Error(res.error);
      router.refresh();
    } catch (err: any) {
      alert(err.message || 'Failed to update order status');
    } finally {
      setActionLoading(false);
    }
  };

  // Open Tracking Modal
  const handleOpenTracking = (order: AdminOrder) => {
    setTrackingModalOrder(order);
    setCourierInput(order.shipping_courier || 'JNE');
    setTrackingInput(order.tracking_number || '');
  };

  // Save Tracking Waybill
  const handleSaveTracking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackingModalOrder) return;
    setActionLoading(true);

    try {
      const res = await updateOrderTracking(
        trackingModalOrder.id,
        trackingInput,
        courierInput
      );
      if (res.error) throw new Error(res.error);
      setTrackingModalOrder(null);
      router.refresh();
    } catch (err: any) {
      alert(err.message || 'Failed to save tracking number');
    } finally {
      setActionLoading(false);
    }
  };

  // Delete Order
  const handleConfirmDeleteOrder = async () => {
    if (!deleteOrderTarget) return;
    setActionLoading(true);

    try {
      const res = await deleteOrder(deleteOrderTarget.id);
      if (res.error) throw new Error(res.error);
      setDeleteOrderTarget(null);
      router.refresh();
    } catch (err: any) {
      alert(err.message || 'Failed to delete order');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* ── Toolbar: Search & Filters ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#0e0e0e]/80 border border-[#F4EBD9]/10 p-4 rounded-2xl backdrop-blur-md">
        <div className="flex flex-1 flex-col sm:flex-row items-center gap-3">
          {/* Search Box */}
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#F4EBD9]/40" />
            <input
              type="text"
              placeholder="Search order ID, customer, or tracking..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-black/60 border border-white/10 hover:border-white/20 focus:border-[#D97706] rounded-xl text-xs font-mono text-[#F4EBD9] outline-none transition-all placeholder:text-[#F4EBD9]/30"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#F4EBD9]/40 hover:text-[#F4EBD9]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-auto bg-black/60 border border-white/10 text-[#F4EBD9] px-3.5 py-2 rounded-xl text-xs font-mono outline-none focus:border-[#D97706]"
          >
            <option value="ALL">All Order Statuses</option>
            <option value="PAID">Paid</option>
            <option value="PROCESSING">Processing</option>
            <option value="SHIPPED">Shipped (In Transit)</option>
            <option value="PENDING_PAYMENT">Pending Payment</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        <div className="text-[11px] font-mono text-[#F4EBD9]/50">
          Total: <span className="text-[#D97706] font-bold">{filteredOrders.length}</span> orders
        </div>
      </div>

      {/* ── Orders Table ── */}
      {filteredOrders.length === 0 ? (
        <div className="p-16 text-center rounded-2xl bg-[#0e0e0e] border border-[#F4EBD9]/10 shadow-2xl">
          <ShoppingBag className="w-12 h-12 text-[#D97706]/40 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-[#F4EBD9]">No orders found</h3>
          <p className="text-xs text-[#F4EBD9]/60 font-mono mt-1 mb-4">
            Customer checkout orders from the storefront will appear here automatically.
          </p>
          {searchTerm || statusFilter !== 'ALL' ? (
            <button
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('ALL');
              }}
              className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-[#F4EBD9] text-xs font-mono transition-colors"
            >
              Reset Filter
            </button>
          ) : null}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#F4EBD9]/15 bg-[#0e0e0e] shadow-2xl">
          <table className="min-w-full divide-y divide-[#F4EBD9]/10">
            <thead className="bg-zinc-950/90 text-[#F4EBD9]/70 text-[11px] font-mono uppercase tracking-wider">
              <tr>
                <th className="py-4 px-4 text-left">Order Ref</th>
                <th className="py-4 px-4 text-left">Customer</th>
                <th className="py-4 px-4 text-left">Status</th>
                <th className="py-4 px-4 text-left">Payment</th>
                <th className="py-4 px-4 text-left">Total</th>
                <th className="py-4 px-4 text-left">Courier &amp; Tracking</th>
                <th className="py-4 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4EBD9]/08 text-xs font-mono">
              {filteredOrders.map((o) => (
                <tr key={o.id} className="hover:bg-white/[0.02] transition-colors">
                  {/* Order Ref & Date */}
                  <td className="py-3.5 px-4">
                    <span className="font-bold text-[#F4EBD9] block font-mono text-xs">
                      #{o.order_number || o.id.slice(0, 8)}
                    </span>
                    <span className="text-[10px] text-[#F4EBD9]/40 block">
                      {new Date(o.created_at).toLocaleDateString('en-US', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </td>

                  {/* Customer Info */}
                  <td className="py-3.5 px-4">
                    <div className="font-sans font-medium text-[#F4EBD9]">
                      {o.profiles?.full_name || 'Collector #' + (o.user_id ? o.user_id.slice(0, 6) : 'Guest')}
                    </div>
                    <div className="text-[10px] text-[#D97706] font-mono mt-0.5">
                      {o.order_items?.length || 0} {(o.order_items?.length || 0) === 1 ? 'item' : 'items'} ordered
                    </div>
                  </td>

                  {/* Status Dropdown */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-1.5">
                      {getStatusBadge(o.status)}
                      <select
                        value={o.status}
                        onChange={(e) => handleQuickStatusChange(o.id, e.target.value)}
                        className="bg-black/50 border border-white/10 hover:border-white/20 text-[#F4EBD9]/80 text-[10px] p-1 rounded outline-none cursor-pointer"
                        title="Update order status directly"
                      >
                        <option value="PENDING_PAYMENT">Pending</option>
                        <option value="PAID">Paid</option>
                        <option value="PROCESSING">Processing</option>
                        <option value="SHIPPED">Shipped</option>
                        <option value="CANCELLED">Cancelled</option>
                      </select>
                    </div>
                  </td>

                  {/* Payment Method */}
                  <td className="py-3.5 px-4">
                    <span className="inline-block px-2 py-0.5 rounded bg-white/[0.04] border border-white/10 text-[#D97706] font-mono text-[10px] font-bold max-w-[120px] truncate">
                      {o.payment_token || 'QRIS'}
                    </span>
                  </td>

                  {/* Total Value */}
                  <td className="py-3.5 px-4 font-bold text-[#D97706] font-mono">
                    {new Intl.NumberFormat('id-ID', {
                      style: 'currency',
                      currency: 'IDR',
                      minimumFractionDigits: 0,
                    }).format(o.total_amount)}
                  </td>

                  {/* Courier & Tracking Waybill */}
                  <td className="py-3.5 px-4">
                    {o.tracking_number ? (
                      <div className="flex items-center gap-1.5">
                        <Truck className="w-3.5 h-3.5 text-sky-400" />
                        <div>
                          <span className="font-mono text-[11px] font-bold text-[#F4EBD9] block">
                            {o.tracking_number}
                          </span>
                          <span className="text-[10px] text-[#F4EBD9]/40 uppercase">
                            {o.shipping_courier || 'Courier'}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleOpenTracking(o)}
                        className="text-[10px] px-2 py-0.5 rounded bg-white/[0.04] hover:bg-[#D97706]/15 hover:text-[#D97706] border border-white/10 text-[#F4EBD9]/60 transition-colors"
                      >
                        + Add Tracking
                      </button>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {/* View Detail Modal */}
                      <button
                        onClick={() => setDetailOrder(o)}
                        title="View Details & Invoice"
                        className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/10 text-[#F4EBD9]/70 hover:text-[#F4EBD9] border border-white/05 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>

                      {/* Edit Tracking Waybill */}
                      <button
                        onClick={() => handleOpenTracking(o)}
                        title="Update Shipping Tracking Number"
                        className="p-1.5 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 border border-sky-500/20 transition-colors"
                      >
                        <Truck className="w-3.5 h-3.5" />
                      </button>

                      {/* Delete / Cancel Order */}
                      <button
                        onClick={() => setDeleteOrderTarget(o)}
                        title="Delete / Cancel Order"
                        className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════════════════ */}
      {/* ── MODAL 1: ORDER DETAIL MODAL ── */}
      {/* ═════════════════════════════════════════════════════════════════════ */}
      {detailOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="bg-[#0e0e0e] border border-[#F4EBD9]/20 rounded-2xl w-full max-w-2xl p-6 sm:p-7 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setDetailOrder(null)}
              className="absolute top-5 right-5 text-[#F4EBD9]/60 hover:text-[#F4EBD9]"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-xs font-mono text-[#D97706] uppercase tracking-wider mb-1">
              <ShoppingBag className="w-4 h-4" />
              <span>Order Fulfillment Details</span>
            </div>
            <h2 className="text-xl font-black text-[#F4EBD9] font-[family-name:var(--font-playfair)] mb-4">
              Invoice #{detailOrder.order_number || detailOrder.id.slice(0, 8).toUpperCase()}
            </h2>

            {/* Overview cards */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mb-6 text-xs font-mono">
              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/10">
                <span className="text-[10px] text-[#F4EBD9]/50 block">Order Status</span>
                <div className="mt-1">{getStatusBadge(detailOrder.status)}</div>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/10">
                <span className="text-[10px] text-[#F4EBD9]/50 block">Total Amount</span>
                <span className="font-bold text-[#D97706] block mt-1">
                  {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(detailOrder.total_amount)}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/10">
                <span className="text-[10px] text-[#F4EBD9]/50 block">Payment Method</span>
                <span className="font-bold text-[#D97706] block mt-1 truncate">
                  {detailOrder.payment_token || 'QRIS'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/10">
                <span className="text-[10px] text-[#F4EBD9]/50 block">Shipping Courier</span>
                <span className="font-bold text-[#F4EBD9] uppercase block mt-1 truncate">
                  {detailOrder.shipping_courier || 'Standard'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/10">
                <span className="text-[10px] text-[#F4EBD9]/50 block">Order Date</span>
                <span className="font-bold text-[#F4EBD9] block mt-1">
                  {new Date(detailOrder.created_at).toLocaleDateString('en-US')}
                </span>
              </div>
            </div>

            {/* Customer & Shipping Details */}
            <div className="p-4 rounded-xl bg-black/40 border border-white/10 mb-6 space-y-2 text-xs font-mono">
              <div className="flex items-center gap-2 text-[#D97706] font-bold uppercase text-[11px]">
                <User className="w-3.5 h-3.5" />
                <span>Recipient &amp; Shipping</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[#F4EBD9]/80 pt-1">
                <div>Name: <span className="font-bold text-[#F4EBD9]">{detailOrder.profiles?.full_name || 'Guest Collector'}</span></div>
                <div>Phone: <span className="font-bold text-[#F4EBD9]">{detailOrder.profiles?.phone || '-'}</span></div>
                <div>Tracking No.: <span className="font-bold text-sky-400 font-mono">{detailOrder.tracking_number || 'Not entered'}</span></div>
                <div>Payment Method: <span className="font-bold text-[#D97706]">{detailOrder.payment_token || 'QRIS'}</span></div>
              </div>
            </div>

            {/* Items Breakdown */}
            <h4 className="text-xs font-mono uppercase tracking-wider text-[#D97706] mb-2 font-bold flex items-center gap-1.5">
              <Package className="w-3.5 h-3.5" />
              <span>Ordered Merchandise Items</span>
            </h4>
            <div className="rounded-xl border border-white/10 overflow-hidden bg-black/40 mb-6">
              <table className="w-full text-xs font-mono">
                <thead className="bg-white/[0.04] text-[#F4EBD9]/60 border-b border-white/05">
                  <tr>
                    <th className="py-2.5 px-3 text-left">Product</th>
                    <th className="py-2.5 px-3 text-left">Size</th>
                    <th className="py-2.5 px-3 text-right">Price</th>
                    <th className="py-2.5 px-3 text-right">Qty</th>
                    <th className="py-2.5 px-3 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/05">
                  {detailOrder.order_items && detailOrder.order_items.length > 0 ? (
                    detailOrder.order_items.map((it) => (
                      <tr key={it.id}>
                        <td className="py-2.5 px-3 font-sans font-bold text-[#F4EBD9]">
                          {it.product_title}
                        </td>
                        <td className="py-2.5 px-3 text-[#D97706] font-bold">{it.product_size}</td>
                        <td className="py-2.5 px-3 text-right text-[#F4EBD9]/70">
                          {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(it.price_at_purchase)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-bold text-[#F4EBD9]">{it.quantity}</td>
                        <td className="py-2.5 px-3 text-right font-bold text-[#D97706]">
                          {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(it.price_at_purchase * it.quantity)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-4 text-center text-[#F4EBD9]/40">
                        No itemized products found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Quick Actions in Detail */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-white/10">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-[#F4EBD9]/60">Update Status:</span>
                <select
                  value={detailOrder.status}
                  onChange={(e) => {
                    handleQuickStatusChange(detailOrder.id, e.target.value);
                    setDetailOrder({ ...detailOrder, status: e.target.value });
                  }}
                  className="bg-black border border-white/15 text-[#F4EBD9] p-1.5 text-xs font-mono rounded-lg outline-none"
                >
                  <option value="PENDING_PAYMENT">Pending Payment</option>
                  <option value="PAID">Paid</option>
                  <option value="PROCESSING">Processing</option>
                  <option value="SHIPPED">Shipped</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const o = detailOrder;
                    setDetailOrder(null);
                    handleOpenTracking(o);
                  }}
                  className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-mono text-xs font-bold transition-colors"
                >
                  Update Tracking
                </button>
                <button
                  onClick={() => setDetailOrder(null)}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-[#F4EBD9] font-mono text-xs transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════════════════ */}
      {/* ── MODAL 2: TRACKING & WAYBILL MODAL ── */}
      {/* ═════════════════════════════════════════════════════════════════════ */}
      {trackingModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-[#0e0e0e] border border-sky-500/40 rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
            <button
              onClick={() => setTrackingModalOrder(null)}
              className="absolute top-4 right-4 text-[#F4EBD9]/60 hover:text-[#F4EBD9]"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-xs font-mono text-sky-400 uppercase tracking-wider mb-1 font-bold">
              <Truck className="w-4 h-4" />
              <span>Enter Shipping Tracking</span>
            </div>
            <h3 className="text-base font-bold text-[#F4EBD9] mb-4">
              Order #{trackingModalOrder.id.slice(0, 8).toUpperCase()}
            </h3>

            <form onSubmit={handleSaveTracking} className="space-y-4 text-xs font-mono">
              <div>
                <label className="block text-[#F4EBD9]/70 uppercase tracking-wider mb-1">
                  Shipping Courier
                </label>
                <select
                  value={courierInput}
                  onChange={(e) => setCourierInput(e.target.value)}
                  className="w-full bg-black/60 border border-white/15 focus:border-sky-400 p-2.5 rounded-lg text-[#F4EBD9] outline-none"
                >
                  <option value="JNE">JNE Express</option>
                  <option value="J&T">J&T Express</option>
                  <option value="SiCepat">SiCepat Express</option>
                  <option value="POS">POS Indonesia</option>
                  <option value="TIKI">TIKI</option>
                  <option value="AnterAja">AnterAja</option>
                </select>
              </div>

              <div>
                <label className="block text-[#F4EBD9]/70 uppercase tracking-wider mb-1">
                  Tracking Number / Waybill <span className="text-sky-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. JNE99182374921"
                  value={trackingInput}
                  onChange={(e) => setTrackingInput(e.target.value)}
                  className="w-full bg-black/60 border border-white/15 focus:border-sky-400 p-2.5 rounded-lg text-[#F4EBD9] font-bold outline-none"
                />
              </div>

              <div className="p-3 rounded-lg bg-sky-500/10 border border-sky-500/20 text-[11px] text-sky-300 leading-relaxed">
                Saving the tracking number will automatically update the order status to <span className="font-bold underline">SHIPPED</span>.
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setTrackingModalOrder(null)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-[#F4EBD9] hover:bg-white/20"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-black uppercase tracking-wider disabled:opacity-50"
                >
                  {actionLoading ? 'Saving...' : 'Save Tracking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════════════════ */}
      {/* ── MODAL 3: DELETE ORDER CONFIRMATION ── */}
      {/* ═════════════════════════════════════════════════════════════════════ */}
      {deleteOrderTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="bg-[#0e0e0e] border border-red-500/40 rounded-2xl w-full max-w-md p-6 text-center shadow-2xl relative">
            <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <h3 className="text-lg font-bold text-[#F4EBD9] mb-2 font-[family-name:var(--font-playfair)]">
              Delete / Cancel Order?
            </h3>
            <p className="text-xs font-mono text-[#F4EBD9]/60 leading-relaxed mb-6">
              Order #{deleteOrderTarget.id.slice(0, 8).toUpperCase()} totaling {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(deleteOrderTarget.total_amount)} will be permanently deleted from transaction history.
            </p>

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setDeleteOrderTarget(null)}
                className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-[#F4EBD9] text-xs font-mono transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionLoading}
                onClick={handleConfirmDeleteOrder}
                className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-mono font-bold text-xs uppercase tracking-wider transition-all disabled:opacity-50"
              >
                {actionLoading ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
