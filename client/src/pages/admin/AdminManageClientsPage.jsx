import React, { useEffect, useState } from 'react';
import {
  Users,
  Search,
  CheckCircle2,
  XCircle,
  FileText,
  MapPin,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  ShieldCheck
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import { formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

const AdminManageClientsPage = () => {
  const [clients, setClients] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const fetchClients = async () => {
    setLoading(true);
    try {
      const data = await adminService.getClients({
        search: search.trim() || undefined,
        page,
        limit: 10
      });
      if (data && data.success) {
        setClients(data.clients || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
      }
    } catch (err) {
      console.error('Failed to load registered clients', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, [page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchClients();
  };

  const handleToggleActive = async (client) => {
    const action = client.isActive ? 'deactivate' : 'activate';
    if (!window.confirm(`Are you sure you want to ${action} ${client.name}'s account?`)) {
      return;
    }

    try {
      await adminService.toggleClientStatus(client._id, !client.isActive);
      toast.success(`Account ${!client.isActive ? 'activated' : 'deactivated'} successfully!`);
      fetchClients();
    } catch (err) {
      toast.error('Failed to update account status');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-gray-200">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">Citizen Directory</h2>
          <p className="text-xs text-gray-500 mt-1">
            View registered community reporters, inspect contribution metrics, and manage account statuses.
          </p>
        </div>
        <span className="text-xs font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-full self-start sm:self-auto">
          {total} Total Registered Citizens
        </span>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search citizens by full name, email, or city..."
              className="w-full pl-11 pr-4 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-forest-800"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-forest-800 text-white text-xs font-bold rounded-xl hover:bg-forest-900 transition-colors"
          >
            Search
          </button>
        </form>
      </div>

      {/* Clients Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-gray-50/80 border-b border-gray-200 text-gray-500 uppercase font-bold tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Citizen Name</th>
                <th className="py-3.5 px-4">Email</th>
                <th className="py-3.5 px-4">City</th>
                <th className="py-3.5 px-3 text-center">Reports Filed</th>
                <th className="py-3.5 px-3 text-center">Issues Resolved</th>
                <th className="py-3.5 px-4">Registered Date</th>
                <th className="py-3.5 px-3">Status</th>
                <th className="py-3.5 px-4 text-right">Account Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={8} className="py-4 px-4">
                      <div className="h-4 bg-gray-100 rounded w-full" />
                    </td>
                  </tr>
                ))
              ) : clients.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-gray-400 font-medium">
                    No registered citizens found.
                  </td>
                </tr>
              ) : (
                clients.map((c) => (
                  <tr key={c._id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-gray-900 flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-emerald-100 text-forest-800 font-bold flex items-center justify-center text-xs flex-shrink-0">
                        {c.name?.charAt(0).toUpperCase()}
                      </div>
                      <span>{c.name}</span>
                    </td>

                    <td className="py-3.5 px-4 text-gray-600 font-mono text-[11px]">
                      {c.email}
                    </td>

                    <td className="py-3.5 px-4 text-gray-600">
                      {c.city || '—'}
                    </td>

                    <td className="py-3.5 px-3 text-center font-bold text-gray-900">
                      {c.reportsCount || 0}
                    </td>

                    <td className="py-3.5 px-3 text-center font-bold text-emerald-700">
                      {c.resolvedCount || 0}
                    </td>

                    <td className="py-3.5 px-4 text-gray-400">
                      {formatDate(c.createdAt)}
                    </td>

                    <td className="py-3.5 px-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          c.isActive
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {c.isActive ? 'Active' : 'Suspended'}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleToggleActive(c)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                          c.isActive
                            ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                            : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        }`}
                      >
                        {c.isActive ? 'Deactivate' : 'Reactivate'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="p-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
            <span>
              Page <strong>{page}</strong> of <strong>{totalPages}</strong> ({total} citizens)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={page === 1}
                className="p-1.5 rounded-lg border border-gray-200 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                disabled={page === totalPages}
                className="p-1.5 rounded-lg border border-gray-200 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminManageClientsPage;
