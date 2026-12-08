import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../../services/adminService';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';

const reasonLabels = {
  closed: 'Center may be closed',
  wrong_address: 'Incorrect address',
  wrong_hours: 'Incorrect opening hours',
  wrong_materials: 'Incorrect accepted materials',
  wrong_contact: 'Incorrect contact details',
  other: 'Other issue'
};

const AdminAgencyReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resolvingId, setResolvingId] = useState('');
  const [error, setError] = useState('');

  const loadReports = useCallback(async () => {
    try {
      setError('');
      setReports(await adminService.getAgencyReports());
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not load listing reports.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const markReviewed = async (report) => {
    const key = `${report.agencyId}-${report._id}`;
    try {
      setResolvingId(key);
      await adminService.resolveAgencyReport(report.agencyId, report._id);
      setReports(current => current.filter(item => `${item.agencyId}-${item._id}` !== key));
      toast.success('Report marked as reviewed. Please update the listing if needed.');
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || 'Could not update this report.');
    } finally {
      setResolvingId('');
    }
  };

  return (
    <section>
      <h1 className="mb-2 text-3xl font-bold text-gray-900 dark:text-white">Recycling Listing Reports</h1>
      <p className="mb-8 text-gray-600 dark:text-gray-400">Review user reports about closed centers or outdated listing details.</p>
      {loading ? <LoadingSpinner size="lg" text="Loading reports..." /> : error ? (
        <p role="alert" className="text-red-600 dark:text-red-400">{error}</p>
      ) : reports.length === 0 ? (
        <div className="card p-8 text-center text-gray-600 dark:text-gray-400">No pending listing reports.</div>
      ) : (
        <div className="space-y-4">
          {reports.map(report => {
            const key = `${report.agencyId}-${report._id}`;
            return (
              <article key={key} className="card p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{reasonLabels[report.reason] || 'Listing needs review'}</h2>
                    <Link to={`/agencies/${report.agencyId}`} className="mt-1 inline-block text-primary-600 hover:underline dark:text-primary-400">
                      {report.agencyName}{report.city ? ` Â· ${report.city}` : ''}
                    </Link>
                    {report.details && <p className="mt-3 whitespace-pre-wrap text-gray-700 dark:text-gray-300">{report.details}</p>}
                    <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
                      Reported by {report.reportedBy?.name || 'A user'}{report.reportedBy?.email ? ` (${report.reportedBy.email})` : ''}
                      {' Â· '}{new Date(report.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <button type="button" disabled={resolvingId === key} onClick={() => markReviewed(report)} className="btn-primary shrink-0 disabled:opacity-50">
                    {resolvingId === key ? 'Saving...' : 'Mark Reviewed'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default AdminAgencyReports;

