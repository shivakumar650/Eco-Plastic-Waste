import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiCalendar, FiMail, FiMapPin, FiUsers } from 'react-icons/fi';
import { campaignService } from '../../services/campaignService';
import { formatDate } from '../../utils/helpers';
import LoadingSpinner from '../../components/LoadingSpinner';

const CampaignRegistrations = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCampaigns = useCallback(async () => {
    try {
      setError('');
      const result = await campaignService.getMyCampaigns();
      setCampaigns(Array.isArray(result) ? result : []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not load your campaign registrations.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCampaigns();
  }, [loadCampaigns]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/dashboard" className="inline-flex items-center text-gray-600 dark:text-gray-400 hover:text-primary-600 mb-6">
          <FiArrowLeft className="mr-2" /> Back to Dashboard
        </Link>
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Campaign Registrations</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">See who signed up for campaigns you organized and contact them about event updates.</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><LoadingSpinner size="lg" text="Loading registrations..." /></div>
        ) : error ? (
          <p role="alert" className="text-center py-12 text-red-600 dark:text-red-400">{error}</p>
        ) : campaigns.length === 0 ? (
          <div className="card p-8 text-center">
            <FiUsers className="mx-auto mb-3 text-gray-400" size={32} />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">No campaigns yet</h2>
            <p className="mt-2 text-gray-600 dark:text-gray-400">Campaigns you organize and their sign-ups will appear here.</p>
            <Link to="/campaigns/create" className="btn-primary inline-flex mt-5">Create a Campaign</Link>
          </div>
        ) : (
          <div className="space-y-6">
            {campaigns.map(campaign => {
              const participants = (campaign.participants || []).filter(item => item.user);
              return (
                <section key={campaign._id} className="card p-6">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white">{campaign.title}</h2>
                      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-600 dark:text-gray-400">
                        <span className="inline-flex items-center"><FiCalendar className="mr-2" />{formatDate(campaign.startDate)} â€“ {formatDate(campaign.endDate)}</span>
                        <span className="inline-flex items-center"><FiMapPin className="mr-2" />{campaign.location}</span>
                      </div>
                    </div>
                    <Link to={`/campaigns/${campaign._id}`} className="btn-secondary text-sm">View Campaign</Link>
                  </div>

                  <div className="mt-5 border-t border-gray-200 dark:border-gray-700 pt-4">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Registered attendees ({participants.length})</h3>
                    {participants.length === 0 ? (
                      <p className="text-sm text-gray-500 dark:text-gray-400">No one has registered yet.</p>
                    ) : (
                      <ul className="divide-y divide-gray-100 dark:divide-gray-700">
                        {participants.map((participant, index) => (
                          <li key={participant.user._id || `${campaign._id}-${index}`} className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                            <span className="font-medium text-gray-900 dark:text-white">{participant.user.name || 'User'}</span>
                            {participant.user.email && (
                              <a href={`mailto:${participant.user.email}`} className="inline-flex items-center text-sm text-primary-600 dark:text-primary-400 hover:underline">
                                <FiMail className="mr-2" />{participant.user.email}
                              </a>
                            )}
                            <span className="text-xs text-gray-500 dark:text-gray-400">Registered {formatDate(participant.joinedAt)}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default CampaignRegistrations;

