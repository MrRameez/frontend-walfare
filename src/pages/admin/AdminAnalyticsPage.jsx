import { useCallback, useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { adminService } from '../../services/appServices.js';
import { ErrorBanner, PageLoader } from '../../components/common/LoadingState.jsx';
import { formatStatusLabel, getErrorMessage } from '../../utils/formatters.js';

const CHART_COLORS = ['#166534', '#10B981', '#059669', '#D97706', '#DC2626', '#4B5563'];

function normalizeChartData(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => ({
    name: item.name || item._id || item.category || item.city || item.status || 'Unknown',
    count: Number(item.count ?? item.total ?? item.value ?? 0),
  }));
}

export default function AdminAnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminService.getAnalytics();
      setData(res);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load analytics data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <PageLoader label="Loading analytics charts..." />;
  if (error) return <ErrorBanner message={error} onRetry={load} />;

  const byCategory = normalizeChartData(data?.byCategory || data?.donationsByCategory);
  const byCity = normalizeChartData(data?.byCity || data?.donationsByCity);
  const byStatus = normalizeChartData(data?.byStatus || data?.donationsByStatus).map((item) => ({
    ...item,
    name: formatStatusLabel(item.name),
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1F2937]">
          Analytics
        </h1>
        <p className="mt-1 text-sm text-[#4B5563]">
          Live distribution of food donations by category, city, and status.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-xl border border-[#E2E8E4] p-6">
          <h2 className="text-base font-semibold text-[#1F2937]">Donations by Category</h2>
          <div className="mt-5 h-72 w-full">
            {byCategory.length === 0 ? (
              <p className="h-full flex items-center justify-center text-sm text-[#6B7280]">No category data available.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byCategory} margin={{ top: 8, right: 12, left: -12, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5ECE8" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: '#4B5563' }}
                    angle={-18}
                    textAnchor="end"
                    height={52}
                  />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#4B5563' }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #E2E8E4',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" name="Donations" fill="#166534" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        <section className="bg-white rounded-xl border border-[#E2E8E4] p-6">
          <h2 className="text-base font-semibold text-[#1F2937]">Donations by City</h2>
          <div className="mt-5 h-72 w-full">
            {byCity.length === 0 ? (
              <p className="h-full flex items-center justify-center text-sm text-[#6B7280]">No city data available.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byCity} margin={{ top: 8, right: 12, left: -12, bottom: 12 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5ECE8" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#4B5563' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#4B5563' }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #E2E8E4',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" name="Donations" fill="#10B981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>
      </div>

      <section className="bg-white rounded-xl border border-[#E2E8E4] p-6">
        <h2 className="text-base font-semibold text-[#1F2937]">Donations by Status</h2>
        <div className="mt-5 h-72 w-full">
          {byStatus.length === 0 ? (
            <p className="h-full flex items-center justify-center text-sm text-[#6B7280]">No status data available.</p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={byStatus}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={95}
                  label={({ name, count }) => `${name}: ${count}`}
                >
                  {byStatus.map((entry, idx) => (
                    <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #E2E8E4',
                    fontSize: '12px',
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>
    </div>
  );
}
