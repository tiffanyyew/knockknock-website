import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, TrendingUp, PackageOpen, AlertCircle, RefreshCw } from 'lucide-react';
import { getAllOrders, GlobalOrder } from '../../lib/adminService';
import { productsData } from '../../data/products';
import { currentSeriesId } from '../../lib/seriesIds';

export default function AdminDashboard() {
  const [orders, setOrders] = useState<GlobalOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAllOrders();
      setOrders(data);
    } catch (e: any) {
      setError(e?.message || 'Failed to load orders. Check Firestore rules.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const totalRevenue = orders.reduce((acc, o) => acc + (o.price ?? 0), 0);
  const toUnbox = orders.filter((o) => o.status === 'to-unbox').length;
  const unboxed = orders.filter((o) => o.status === 'unboxed').length;

  const seriesStats = productsData
    .map((s) => ({
      id: s.id,
      name: s.name,
      count: orders.filter((o) => currentSeriesId(o.seriesId) === s.id).length,
      revenue: orders.filter((o) => currentSeriesId(o.seriesId) === s.id).reduce((acc, o) => acc + (o.price ?? 0), 0),
    }))
    .sort((a, b) => b.count - a.count);

  const recentOrders = orders.slice(0, 8);

  const STATS = [
    {
      label: 'Total Orders',
      value: orders.length,
      icon: Package,
      color: '#85e0e0',
      bg: 'bg-[#85e0e0]/10',
    },
    {
      label: 'Total Revenue',
      value: `RM${totalRevenue.toFixed(2)}`,
      icon: TrendingUp,
      color: '#22c55e',
      bg: 'bg-green-500/10',
    },
    {
      label: 'Pending Unbox',
      value: toUnbox,
      icon: Package,
      color: '#f59e0b',
      bg: 'bg-amber-500/10',
    },
    {
      label: 'Unboxed',
      value: unboxed,
      icon: PackageOpen,
      color: '#a855f7',
      bg: 'bg-purple-500/10',
    },
  ];

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Overview of all store activity</p>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-2xl p-4 mb-8">
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-red-700">Could not load order data</p>
            <p className="text-xs text-red-600 mt-1">{error}</p>
            <p className="text-xs text-red-500 mt-1">
              Make sure you have updated the Firestore security rules to allow admin reads on the <code className="bg-red-100 px-1 rounded">orders</code> collection.
            </p>
          </div>
        </div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {STATS.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center mb-4`}>
              <Icon className="w-5 h-5" style={{ color }} />
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {loading ? <span className="h-6 w-16 bg-gray-100 rounded animate-pulse block" /> : value}
            </p>
            <p className="text-xs font-medium text-gray-500 mt-1 uppercase tracking-wider">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Orders */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h2 className="font-bold text-gray-900">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs font-semibold text-[#85e0e0] hover:text-[#5ecfcf] transition-colors">
              View all →
            </Link>
          </div>
          {loading ? (
            <div className="p-6 space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-10 bg-gray-50 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="p-12 text-center text-gray-400 text-sm">No orders yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left px-6 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Order ID</th>
                    <th className="text-left px-6 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Customer</th>
                    <th className="text-left px-6 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Series</th>
                    <th className="text-left px-6 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                    <th className="text-right px-6 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => {
                    const series = productsData.find((s) => s.id === currentSeriesId(order.seriesId));
                    return (
                      <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-3 font-mono text-xs text-gray-500">#{order.id.toUpperCase().slice(0, 8)}</td>
                        <td className="px-6 py-3">
                          <p className="font-medium text-gray-900 truncate max-w-[120px]">{order.userName}</p>
                          <p className="text-xs text-gray-400 truncate max-w-[120px]">{order.userEmail}</p>
                        </td>
                        <td className="px-6 py-3 text-gray-600 text-xs truncate max-w-[100px]">
                          {series?.name ?? order.seriesId}
                        </td>
                        <td className="px-6 py-3">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                            order.status === 'unboxed'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}>
                            {order.status === 'unboxed' ? 'Unboxed' : 'To Unbox'}
                          </span>
                        </td>
                        <td className="px-6 py-3 text-right font-medium text-gray-900">RM{(order.price ?? 0).toFixed(2)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Series Performance */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="font-bold text-gray-900">Sales by Series</h2>
          </div>
          {loading ? (
            <div className="p-6 space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-14 bg-gray-50 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="p-4 space-y-3">
              {seriesStats.map((s) => {
                const product = productsData.find((p) => p.id === s.id);
                const maxCount = Math.max(...seriesStats.map((x) => x.count), 1);
                return (
                  <div key={s.id} className="p-3 rounded-xl border border-gray-100">
                    <div className="flex items-center gap-3 mb-2">
                      {product?.image && (
                        <img src={product.image} alt="" className="w-8 h-8 object-contain rounded" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-gray-800 truncate">{s.name}</p>
                        <p className="text-xs text-gray-400">{s.count} orders · RM{s.revenue.toFixed(2)}</p>
                      </div>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${(s.count / maxCount) * 100}%`,
                          backgroundColor: '#85e0e0',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
              {seriesStats.every((s) => s.count === 0) && (
                <p className="text-center text-gray-400 text-sm py-8">No sales data yet.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
