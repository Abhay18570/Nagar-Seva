import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Briefcase, CheckCircle, Clock, MapPin, MessageCircle, Phone, X } from 'lucide-react';
import { useIssues } from '../context/IssueContext';
import RealTimeMap from '../components/RealTimeMap';
import {
  buildWhatsappLink,
  formatSubmittedAt,
  formatWhatsappMessage,
  getComplaintTitle,
  getComplaintTypeLabel,
  getContractors,
  getIssueCategory,
  initializeContractorStorage,
  saveContractorAssignment,
  toInternationalMobile,
  validateMobile,
} from '../utils/contractorStorage';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { issues, assignContractorToIssue, markIssueAsResolved } = useIssues();
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [assigningIssue, setAssigningIssue] = useState(null);
  const [availableContractors, setAvailableContractors] = useState([]);
  const [assignmentMessage, setAssignmentMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    initializeContractorStorage();
    setAvailableContractors(getContractors().filter(contractor => contractor.availability === 'Available'));
  }, [issues]);

  const getStatusBadgeClasses = (status, dark = false) => {
    if (status === 'resolved') return dark ? 'bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-400' : 'bg-green-100 text-green-600';
    if (status === 'in_progress') return dark ? 'bg-orange-100 text-orange-600 dark:bg-orange-900 dark:text-orange-400' : 'bg-orange-100 text-orange-600';
    if (status === 'assigned') return dark ? 'bg-purple-100 text-purple-600 dark:bg-purple-900 dark:text-purple-400' : 'bg-purple-100 text-purple-600';
    return dark ? 'bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-400' : 'bg-blue-100 text-blue-600';
  };

  const stats = [
    { label: 'Total Issues', value: issues.length, icon: AlertCircle, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
    { label: 'Pending', value: issues.filter(i => i.status === 'pending').length, icon: Clock, color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-900/20' },
    { label: 'In Progress', value: issues.filter(i => i.status === 'in_progress').length, icon: Clock, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20' },
    { label: 'Resolved', value: issues.filter(i => i.status === 'resolved').length, icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/20' },
  ];

  const openContractorAssignment = (issue) => {
    setAssignmentMessage({ type: '', text: '' });
    setAssigningIssue(issue);
  };

  const buildAssignment = (issue, contractor) => ({
    contractorId: contractor.id,
    contractorName: contractor.name,
    specialization: contractor.specialization,
    mobile: toInternationalMobile(contractor.mobile),
    complaintId: issue.id,
    complaintTitle: getComplaintTitle(issue),
    complaintType: getComplaintTypeLabel(issue),
    description: issue.description,
    category: getIssueCategory(issue),
    citizenName: issue.citizenName || issue.citizenId || 'Citizen',
    location: issue.location?.address || 'Location not available',
    coordinates: {
      latitude: Number(issue.location?.lat || 0).toFixed(4),
      longitude: Number(issue.location?.lng || 0).toFixed(4),
    },
    submittedAt: issue.reportedAt,
    status: 'Assigned',
    sentAt: new Date().toISOString(),
  });

  const handleSendToContractor = (issue, contractor) => {
    setAssignmentMessage({ type: '', text: '' });

    if (!contractor.mobile || !validateMobile(contractor.mobile)) {
      setAssignmentMessage({ type: 'error', text: 'Valid WhatsApp number required' });
      return;
    }

    const whatsappWindow = window.open('', '_blank');
    const assignment = buildAssignment(issue, contractor);
    saveContractorAssignment(assignment);
    assignContractorToIssue(issue.id, {
      id: contractor.id,
      name: contractor.name,
      mobile: assignment.mobile,
      specialization: contractor.specialization,
    });

    const whatsappLink = buildWhatsappLink(assignment.mobile, formatWhatsappMessage(assignment));
    if (whatsappWindow) {
      whatsappWindow.location.href = whatsappLink;
    } else {
      window.open(whatsappLink, '_blank');
    }

    setAssignmentMessage({ type: 'success', text: 'Contractor assigned successfully and WhatsApp opened.' });
    setAssigningIssue(null);
  };

  const handleResolveIssue = (issueId) => {
    markIssueAsResolved(issueId);
    setSelectedIssue((prev) => (prev?.id === issueId ? { ...prev, status: 'resolved' } : prev));
  };

  const IssueDetailModal = ({ issue, onClose }) => {
    if (!issue) return null;
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={onClose} className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
        <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} onClick={(e) => e.stopPropagation()} className="bg-white dark:bg-gray-800 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 flex items-center justify-between bg-gradient-to-r from-blue-500 to-purple-500 text-white p-6 z-10">
            <h2 className="text-2xl font-bold">Issue Details</h2>
            <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-lg"><X className="w-6 h-6" /></button>
          </div>

          <div className="p-8 space-y-6">
            {/* Issue Header */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">Issue ID</p>
                <p className="text-lg font-bold">#{issue.id}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">Type</p>
                <p className="text-lg font-bold">{issue.type.replace('_', ' ').toUpperCase()}{issue.customTypeLabel ? ` - ${issue.customTypeLabel}` : ''}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">Reported By</p>
                <p className="text-lg font-bold">{issue.citizenName}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">Status</p>
                <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${getStatusBadgeClasses(issue.status, true)}`}>{issue.status.replace('_', ' ')}</span>
              </div>
            </div>

            <div className="border-t dark:border-gray-700"></div>

            {/* Description */}
            <div>
              <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-2">Description</p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{issue.description}</p>
            </div>

            {/* Location */}
            <div>
              <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-2">Location</p>
              <p className="text-gray-700 dark:text-gray-300 mb-4">📍 {issue.location.address}</p>
              <div className="rounded-2xl overflow-hidden h-80">
                <RealTimeMap
                  center={[issue.location.lat, issue.location.lng]}
                  markers={[{ id: issue.id, lat: issue.location.lat, lng: issue.location.lng, type: issue.type, description: issue.description, address: issue.location.address }]}
                  selectedLocation={issue.location}
                  height="100%"
                  zoom={15}
                />
              </div>
            </div>

            {/* Images */}
            {(issue.imageUrl || issue.afterImageUrl) && (
              <div>
                <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-4">Evidence</p>
                <div className="grid grid-cols-2 gap-4">
                  {issue.imageUrl && (
                    <div>
                      <p className="text-xs font-semibold text-gray-500 mb-2">Before</p>
                      <img src={issue.imageUrl} alt="Before" className="w-full h-64 object-cover rounded-xl" />
                    </div>
                  )}
                  {issue.afterImageUrl && (
                    <div>
                      <p className="text-xs font-semibold text-gray-500 mb-2">After</p>
                      <img src={issue.afterImageUrl} alt="After" className="w-full h-64 object-cover rounded-xl" />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Contractor Assignment */}
            {issue.assignedContractorName && (
              <div>
                <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-2">Assigned Contractor</p>
                <p className="text-gray-700 dark:text-gray-300">{issue.assignedContractorName}</p>
              </div>
            )}

            <div className="border-t dark:border-gray-700"></div>

            {/* Status Actions */}
            <div className="flex gap-3 justify-end">
              <button onClick={() => { openContractorAssignment(issue); onClose(); }} className="px-6 py-3 bg-blue-500 text-white rounded-xl font-semibold hover:bg-blue-600">
                {issue.assignedContractorName ? 'Reassign Contractor' : 'Assign Contractor'}
              </button>
              <button
                onClick={() => { handleResolveIssue(issue.id); onClose(); }}
                disabled={issue.status === 'resolved'}
                className={`px-6 py-3 rounded-xl font-semibold ${issue.status === 'resolved' ? 'bg-gray-300 text-gray-600 cursor-not-allowed' : 'bg-green-500 text-white hover:bg-green-600'}`}
              >
                {issue.status === 'resolved' ? 'Resolved' : 'Issue Solved'}
              </button>
              <button onClick={onClose} className="px-6 py-3 bg-gray-500 text-white rounded-xl font-semibold hover:bg-gray-600">
                Close
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    );
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8 text-gradient">Admin Command Center</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
        {stats.map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="stat-card">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-4 rounded-2xl ${stat.bg}`}><stat.icon className={`w-8 h-8 ${stat.color}`} /></div>
              <div className={`text-4xl font-bold ${stat.color}`}>{stat.value}</div>
            </div>
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      <h2 className="text-2xl font-bold mb-6">All Issues</h2>
      <div className="glass-card rounded-2xl overflow-hidden">
        {issues.length === 0 ? (
          <div className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">No issues reported yet.</div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase">ID</th>
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase">Type</th>
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase">Status</th>
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase">Citizen</th>
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {issues.map((issue) => (
                <tr key={issue.id} onClick={() => setSelectedIssue(issue)} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer transition">
                  <td className="px-6 py-4 font-mono text-sm">#{issue.id}</td>
                  <td className="px-6 py-4 font-semibold">{getComplaintTypeLabel(issue)}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadgeClasses(issue.status)}`}>
                      {issue.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm">{issue.citizenName}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button onClick={(event) => { event.stopPropagation(); openContractorAssignment(issue); }} className="px-3 py-1 bg-blue-500 text-white rounded-lg text-xs hover:bg-blue-600">
                        {issue.assignedContractorName ? 'Reassign Contractor' : 'Assign Contractor'}
                      </button>
                      <button
                        onClick={(event) => { event.stopPropagation(); handleResolveIssue(issue.id); }}
                        disabled={issue.status === 'resolved'}
                        className={`px-3 py-1 rounded-lg text-xs ${issue.status === 'resolved' ? 'bg-gray-200 text-gray-500 cursor-not-allowed dark:bg-gray-700 dark:text-gray-400' : 'bg-green-500 text-white hover:bg-green-600'}`}
                      >
                        {issue.status === 'resolved' ? 'Resolved' : 'Issue Solved'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <IssueDetailModal issue={selectedIssue} onClose={() => setSelectedIssue(null)} />

      {assigningIssue && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setAssigningIssue(null)}>
          <motion.div initial={{ scale: 0.96 }} animate={{ scale: 1 }} onClick={(event) => event.stopPropagation()} className="w-full max-w-5xl rounded-3xl bg-white p-6 shadow-2xl dark:bg-gray-900">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Assign Contractor</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">Choose an available contractor and send complaint details on WhatsApp.</p>
              </div>
              <button onClick={() => setAssigningIssue(null)} className="rounded-xl bg-gray-100 p-2 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700">
                <X className="h-5 w-5" />
              </button>
            </div>

            {assignmentMessage.text && (
              <div className={`mb-5 rounded-2xl px-4 py-3 text-sm font-semibold ${assignmentMessage.type === 'error' ? 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-300' : 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-300'}`}>
                {assignmentMessage.text}
              </div>
            )}

            <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
              <div className="rounded-3xl border border-gray-200 p-5 dark:border-gray-700">
                <h3 className="mb-4 text-lg font-bold">Complaint Details</h3>
                <div className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
                  <p><span className="font-semibold text-gray-900 dark:text-white">Complaint ID:</span> #{assigningIssue.id}</p>
                  <p><span className="font-semibold text-gray-900 dark:text-white">Complaint Type:</span> {getComplaintTypeLabel(assigningIssue)}</p>
                  <p><span className="font-semibold text-gray-900 dark:text-white">Complaint Title:</span> {getComplaintTitle(assigningIssue)}</p>
                  <p><span className="font-semibold text-gray-900 dark:text-white">Citizen:</span> {assigningIssue.citizenName}</p>
                  <p><span className="font-semibold text-gray-900 dark:text-white">Description:</span> {assigningIssue.description}</p>
                  <p className="inline-flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 text-primary" /><span><span className="font-semibold text-gray-900 dark:text-white">Location:</span> {assigningIssue.location?.address}</span></p>
                  <p><span className="font-semibold text-gray-900 dark:text-white">Coordinates:</span> {Number(assigningIssue.location?.lat || 0).toFixed(4)}, {Number(assigningIssue.location?.lng || 0).toFixed(4)}</p>
                  <p><span className="font-semibold text-gray-900 dark:text-white">Date and Time:</span> {formatSubmittedAt(assigningIssue.reportedAt)}</p>
                </div>
              </div>

              <div>
                <h3 className="mb-4 text-lg font-bold">Available Contractors</h3>
                <div className="space-y-4 max-h-[460px] overflow-y-auto pr-1">
                  {availableContractors.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-gray-300 p-6 text-center text-gray-500 dark:border-gray-700 dark:text-gray-400">
                      No available contractors found. Add contractors from View All Contractors.
                    </div>
                  ) : (
                    availableContractors.map(contractor => (
                      <motion.div key={contractor.id} whileHover={{ y: -2 }} className="rounded-2xl border border-gray-200 p-4 dark:border-gray-700">
                        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                          <div>
                            <div className="flex items-center gap-2">
                              <div className="rounded-xl bg-gradient-to-br from-primary to-accent p-2 text-white">
                                <Briefcase className="h-4 w-4" />
                              </div>
                              <div>
                                <h4 className="font-bold">{contractor.name}</h4>
                                <p className="text-sm font-semibold text-primary">{contractor.specialization}</p>
                              </div>
                            </div>
                            <div className="mt-3 space-y-1 text-sm text-gray-600 dark:text-gray-400">
                              <p className="inline-flex items-center gap-2"><Phone className="h-4 w-4 text-primary" />{contractor.mobile}</p>
                              <p>{contractor.email}</p>
                              <p>{contractor.city}, {contractor.state}</p>
                            </div>
                          </div>
                          <button onClick={() => handleSendToContractor(assigningIssue, contractor)} className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-500 px-4 py-2 text-sm font-semibold text-white hover:bg-green-600">
                            <MessageCircle className="h-4 w-4" />Send on WhatsApp
                          </button>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

export default AdminDashboard;
