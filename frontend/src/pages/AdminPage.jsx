import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Trash2, CheckCircle2 } from 'lucide-react';
import { adminService } from '../services/adminService';
import { itemService } from '../services/itemService';
import { useToast } from '../hooks/useToast';
import StatusBadge from '../components/StatusBadge';
import { formatDate } from '../utils/constants';

export default function AdminPage() {
  const { showToast } = useToast();
  const [stats, setStats] = useState(null);
  const [recentItems, setRecentItems] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [overviewRes, usersRes] = await Promise.all([
        adminService.getOverview(),
        adminService.getUsers(),
      ]);
      setStats(overviewRes.stats);
      setRecentItems(overviewRes.recentItems || []);
      setUsers(usersRes.users || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleToggleItemStatus = async (item) => {
    const nextStatus = item.status === 'open' ? 'resolved' : 'open';
    try {
      const { item: updated } = await itemService.updateItem(item._id, { status: nextStatus });
      setRecentItems((prev) => prev.map((it) => (it._id === item._id ? updated : it)));
      showToast(`Listing updated to ${nextStatus}`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteItem = async (itemId) => {
    if (!window.confirm('Moderating action: delete this listing permanently?')) return;
    try {
      await itemService.deleteItem(itemId);
      setRecentItems((prev) => prev.filter((it) => it._id !== itemId));
      showToast('Listing deleted by admin', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleRoleChange = async (userId, role) => {
    try {
      const { user: updated } = await adminService.updateUserRole(userId, role);
      setUsers((prev) => prev.map((u) => (u._id === userId ? updated : u)));
      showToast(`Updated role to ${role}`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="h-64 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Admin Moderation Panel
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Platform metrics, listing moderation, and user role management
          </p>
        </div>
      </div>

      {stats && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: 'Registered Users', value: stats.totalUsers },
            { label: 'Total Listings', value: stats.totalItems },
            { label: 'Recovery Rate', value: `${stats.recoveryRate}%` },
            { label: 'Total Messages', value: stats.totalMessages },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{stat.label}</p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Recent Listings Moderation */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Recent Listings</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <tr>
                <th className="py-2.5 pr-4">Item</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5 pr-4">Poster</th>
                <th className="py-2.5 pr-4">Date</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentItems.map((item) => (
                <tr key={item._id}>
                  <td className="py-3 pr-4">
                    <Link
                      to={`/items/${item._id}`}
                      className="font-semibold text-slate-900 hover:text-indigo-600 dark:text-white"
                    >
                      {item.title}
                    </Link>
                    <p className="text-xs text-slate-500">{item.location}</p>
                  </td>
                  <td className="py-3 pr-4">
                    <StatusBadge type={item.type} status={item.status} />
                  </td>
                  <td className="py-3 pr-4 text-xs text-slate-600 dark:text-slate-300">
                    {item.userId?.name || 'User'} ({item.userId?.email || '—'})
                  </td>
                  <td className="py-3 pr-4 text-xs text-slate-500">{formatDate(item.date)}</td>
                  <td className="py-3 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleItemStatus(item)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                        {item.status === 'open' ? 'Resolve' : 'Reopen'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item._id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Users Table */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Platform Users</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <tr>
                <th className="py-2.5 pr-4">Name</th>
                <th className="py-2.5 pr-4">Email</th>
                <th className="py-2.5 pr-4">Joined</th>
                <th className="py-2.5 text-right">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="py-3 pr-4 font-semibold text-slate-900 dark:text-white">
                    {u.name}
                  </td>
                  <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">{u.email}</td>
                  <td className="py-3 pr-4 text-xs text-slate-500">{formatDate(u.createdAt)}</td>
                  <td className="py-3 text-right">
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u._id, e.target.value)}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
                    >
                      <option value="user">user</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
