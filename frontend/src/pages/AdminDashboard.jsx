import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee,
  Package,
  Clock,
  AlertTriangle,
  Plus,
  ClipboardList,
  Store,
  CheckCircle2,
  ArrowUpRight,
} from 'lucide-react';
import { Badge as AstryxBadge } from '@astryxdesign/core/Badge';
import API from '@/services/api';
import { SpotlightCard, CountUp } from '@/components/bits/ReactBits';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const response = await API.get('/api/admin/dashboard/summary');
      setStats(response.data);
    } catch (error) {
      console.error('Error loading dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="psk-container py-12 space-y-6">
        <Skeleton className="h-9 w-72" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-72 rounded-xl" />
          <Skeleton className="h-72 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="psk-container py-10 md:py-16 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-6">
        <div className="space-y-1">
          <p className="font-code text-xs uppercase tracking-wider text-accent">
            ADMINISTRATION CONSOLE
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-normal text-primary">
            Sales &amp; Inventory Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Button variant="outline" size="sm" asChild>
            <Link to="/admin/orders">
              <ClipboardList className="h-4 w-4" />
              Review Orders
            </Link>
          </Button>
          <Button variant="amber" size="sm" asChild>
            <Link to="/admin/products">
              <Plus className="h-4 w-4" />
              Manage Products
            </Link>
          </Button>
        </div>
      </div>

      {stats && (
        <>
          {/* KPI Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <SpotlightCard className="p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-code text-xs uppercase tracking-wider text-secondary">
                  Total Revenue
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-success-muted text-status-success">
                  <IndianRupee className="h-4 w-4" />
                </div>
              </div>
              <p className="font-heading text-3xl font-semibold text-primary">
                <CountUp to={stats.totalRevenue || 0} prefix="₹" decimals={2} />
              </p>
            </SpotlightCard>

            <SpotlightCard className="p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-code text-xs uppercase tracking-wider text-secondary">
                  Total Orders
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-info-muted text-status-info">
                  <Package className="h-4 w-4" />
                </div>
              </div>
              <p className="font-heading text-3xl font-semibold text-primary">
                <CountUp to={stats.totalOrders || 0} />
              </p>
            </SpotlightCard>

            <SpotlightCard className="p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-code text-xs uppercase tracking-wider text-secondary">
                  Pending Orders
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-warning-muted text-status-warning">
                  <Clock className="h-4 w-4" />
                </div>
              </div>
              <p className="font-heading text-3xl font-semibold text-primary">
                <CountUp to={stats.pendingOrdersCount || 0} />
              </p>
            </SpotlightCard>

            <SpotlightCard
              className={cn(
                'p-6 space-y-3',
                stats.lowStockProducts.length > 0 && 'border-warning/60'
              )}
            >
              <div className="flex items-center justify-between">
                <span className="font-code text-xs uppercase tracking-wider text-secondary">
                  Low Stock Items
                </span>
                <div
                  className={cn(
                    'flex h-9 w-9 items-center justify-center rounded-lg',
                    stats.lowStockProducts.length > 0
                      ? 'bg-error-muted text-status-error'
                      : 'bg-success-muted text-status-success'
                  )}
                >
                  <AlertTriangle className="h-4 w-4" />
                </div>
              </div>
              <p className="font-heading text-3xl font-semibold text-primary">
                <CountUp to={stats.lowStockProducts.length || 0} suffix=" Alerts" />
              </p>
            </SpotlightCard>
          </div>

          {/* Panels Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* Low Stock Alerts */}
            <Card>
              <CardHeader>
                <CardTitle>Low Stock Inventory Warnings</CardTitle>
                <CardDescription>Products below 10 units remaining in stock</CardDescription>
              </CardHeader>
              <CardContent>
                {stats.lowStockProducts.length === 0 ? (
                  <div className="flex items-center gap-2.5 rounded-lg border border-success/30 bg-success-muted p-4 text-sm font-medium text-status-success">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    All product inventory levels are healthy.
                  </div>
                ) : (
                  <div className="divide-y divide-border rounded-lg border border-border">
                    {stats.lowStockProducts.map((prod) => (
                      <div
                        key={prod.id}
                        className="flex flex-wrap items-center justify-between gap-3 p-4"
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-primary truncate">{prod.name}</p>
                          <p className="font-code text-xs text-secondary">
                            {prod.unit} · {prod.category}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <AstryxBadge
                            variant="error"
                            label={`${prod.stockQuantity} left`}
                          />
                          <Button variant="outline" size="sm" asChild>
                            <Link to={`/admin/products?edit=${prod.id}`}>Restock</Link>
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Top Selling Products */}
            <Card>
              <CardHeader>
                <CardTitle>Top Selling Products</CardTitle>
                <CardDescription>Cumulative volume sold across completed orders</CardDescription>
              </CardHeader>
              <CardContent>
                {stats.topSellingProducts.length === 0 ? (
                  <p className="text-sm text-secondary py-6 text-center">No sales recorded yet.</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product Name</TableHead>
                        <TableHead className="text-right">Quantity Sold</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {stats.topSellingProducts.map((item, idx) => (
                        <TableRow key={idx}>
                          <TableCell className="font-medium">{item.productName}</TableCell>
                          <TableCell className="text-right font-code font-semibold tabular-nums">
                            {item.quantitySold} units
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Quick Store Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Store Actions</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Link
                to="/admin/products"
                className="flex items-center justify-between rounded-xl border border-border bg-body p-4 hover:border-accent transition-colors"
              >
                <span className="flex items-center gap-3 text-sm font-medium text-primary">
                  <Plus className="h-4 w-4 text-accent" />
                  Create or Edit Oil Product
                </span>
                <ArrowUpRight className="h-4 w-4 text-secondary" />
              </Link>
              <Link
                to="/admin/orders"
                className="flex items-center justify-between rounded-xl border border-border bg-body p-4 hover:border-accent transition-colors"
              >
                <span className="flex items-center gap-3 text-sm font-medium text-primary">
                  <ClipboardList className="h-4 w-4 text-accent" />
                  Review Incoming Orders
                </span>
                <ArrowUpRight className="h-4 w-4 text-secondary" />
              </Link>
              <Link
                to="/"
                className="flex items-center justify-between rounded-xl border border-border bg-body p-4 hover:border-accent transition-colors"
              >
                <span className="flex items-center gap-3 text-sm font-medium text-primary">
                  <Store className="h-4 w-4 text-accent" />
                  View Public Storefront
                </span>
                <ArrowUpRight className="h-4 w-4 text-secondary" />
              </Link>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
