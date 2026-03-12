import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { Briefcase, Edit, Eye, MapPin, MessageCircle, Phone, PlusCircle, Save, Send, Trash2, UserCheck } from 'lucide-react';
import { useIssues } from '../context/IssueContext';
import {
  buildWhatsappLink,
  contractorSpecializations,
  deleteContractor,
  formatSubmittedAt,
  formatWhatsappMessage,
  getAssignments,
  getComplaintTitle,
  getComplaintTypeLabel,
  getContractors,
  hasValidComplaintDetails,
  getIssueCategory,
  initializeContractorStorage,
  saveContractor,
  saveContractorAssignment,
  toInternationalMobile,
  updateContractor,
  validateEmail,
  validateMobile,
} from '../utils/contractorStorage';

const emptyContractorForm = {
  name: '',
  specialization: '',
  email: '',
  mobile: '',
  address: '',
  city: '',
  state: '',
  availability: 'Available',
  notes: '',
};

const ContractorPage = () => {
  const location = useLocation();
  const { issues, assignContractorToIssue } = useIssues();
  const [contractors, setContractors] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [formData, setFormData] = useState(emptyContractorForm);
  const [formErrors, setFormErrors] = useState({});
  const [editingContractorId, setEditingContractorId] = useState(null);
  const [selectedContractorId, setSelectedContractorId] = useState('');
  const [selectedIssueId, setSelectedIssueId] = useState(location.state?.issueId || '');
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    initializeContractorStorage();
    setContractors(getContractors());
    setAssignments(getAssignments());
  }, []);

  useEffect(() => {
    if (location.state?.issueId) {
      setSelectedIssueId(location.state.issueId);
      setFormErrors(prev => ({ ...prev, issue: '' }));
    }
  }, [location.state]);

  const selectedIssue = useMemo(
    () => issues.find(issue => issue.id === selectedIssueId) || null,
    [issues, selectedIssueId]
  );

  const suggestedSpecialization = selectedIssue ? getIssueCategory(selectedIssue) : '';

  const sortedContractors = useMemo(() => {
    return [...contractors].sort((first, second) => {
      const firstMatches = first.specialization === suggestedSpecialization ? 1 : 0;
      const secondMatches = second.specialization === suggestedSpecialization ? 1 : 0;
      return secondMatches - firstMatches;
    });
  }, [contractors, suggestedSpecialization]);

  useEffect(() => {
    if (suggestedSpecialization && !editingContractorId && !formData.specialization) {
      setFormData(prev => ({ ...prev, specialization: suggestedSpecialization }));
    }
  }, [editingContractorId, formData.specialization, suggestedSpecialization]);

  const selectedContractor = contractors.find(contractor => contractor.id === selectedContractorId) || null;

  const refreshStoredData = () => {
    setContractors(getContractors());
    setAssignments(getAssignments());
  };

  const clearForm = () => {
    setFormData({
      ...emptyContractorForm,
      specialization: suggestedSpecialization || '',
    });
    setFormErrors({});
    setEditingContractorId(null);
    setErrorMessage('');
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setFormErrors(prev => ({ ...prev, [name]: '' }));
    setErrorMessage('');
  };

  const validateContractorForm = () => {
    const errors = {};

    if (!formData.name.trim()) errors.name = 'Contractor Name is required';
    if (!formData.specialization) errors.specialization = 'Specialization is required';
    if (!formData.email.trim()) {
      errors.email = 'Email ID is required';
    } else if (!validateEmail(formData.email.trim())) {
      errors.email = 'Enter a valid email address';
    }

    if (!formData.mobile.trim()) {
      errors.mobile = 'Mobile Number is required';
    } else if (!validateMobile(formData.mobile)) {
      errors.mobile = 'Enter a valid mobile number';
    }

    if (!formData.address.trim()) errors.address = 'Address is required';
    if (!formData.city.trim()) errors.city = 'City is required';
    if (!formData.state.trim()) errors.state = 'State is required';
    if (!formData.availability) errors.availability = 'Availability Status is required';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveContractor = () => {
    if (!validateContractorForm()) return null;

    setSuccessMessage('');
    setErrorMessage('');

    let savedContractor;
    if (editingContractorId) {
      savedContractor = updateContractor(editingContractorId, formData);
    } else {
      savedContractor = saveContractor(formData);
    }

    refreshStoredData();
    setSuccessMessage(editingContractorId ? 'Contractor updated successfully.' : 'Contractor saved successfully.');
    setSelectedContractorId(savedContractor.id);
    setEditingContractorId(null);
    setFormErrors({});
    setFormData({
      ...emptyContractorForm,
      specialization: suggestedSpecialization || '',
    });
    return savedContractor;
  };

  const buildAssignmentFromIssue = (contractor) => {
    if (!selectedIssue) return null;

    return {
      contractorId: contractor.id,
      contractorName: contractor.name,
      specialization: contractor.specialization,
      mobile: toInternationalMobile(contractor.mobile),
      complaintId: selectedIssue.id,
      complaintTitle: getComplaintTitle(selectedIssue),
      complaintType: getComplaintTypeLabel(selectedIssue),
      description: selectedIssue.description,
      category: getIssueCategory(selectedIssue),
      citizenName: selectedIssue.citizenName || selectedIssue.citizenId || 'Citizen',
      location: selectedIssue.location?.address || 'Location not available',
      coordinates: {
        latitude: Number(selectedIssue.location?.lat || 0).toFixed(4),
        longitude: Number(selectedIssue.location?.lng || 0).toFixed(4),
      },
      submittedAt: selectedIssue.reportedAt,
      status: 'Assigned',
      sentAt: new Date().toISOString(),
    };
  };

  const generateWhatsAppLink = (assignment) => {
    const message = formatWhatsappMessage(assignment);
    return buildWhatsappLink(assignment.mobile, message);
  };

  const handleAssignContractor = (event, contractorOverride = null) => {
    event?.preventDefault();
    setSuccessMessage('');
    setErrorMessage('');

    const whatsappWindow = window.open('', '_blank');

    const contractorToUse = contractorOverride || selectedContractor || handleSaveContractor();

    if (!contractorToUse) {
      if (whatsappWindow) {
        whatsappWindow.close();
      }
      return;
    }

    if (!selectedIssue) {
      setFormErrors(prev => ({ ...prev, issue: 'Select a complaint before sending to contractor' }));
      if (whatsappWindow) {
        whatsappWindow.close();
      }
      return;
    }

    if (!contractorToUse.mobile || !validateMobile(contractorToUse.mobile)) {
      setErrorMessage('Valid WhatsApp number required');
      if (whatsappWindow) {
        whatsappWindow.close();
      }
      return;
    }

    const assignment = buildAssignmentFromIssue(contractorToUse);
    if (!assignment || !hasValidComplaintDetails(selectedIssue)) {
      setErrorMessage('Complaint details must exist before sending');
      if (whatsappWindow) {
        whatsappWindow.close();
      }
      return;
    }

    saveContractorAssignment(assignment);
    assignContractorToIssue(selectedIssue.id, {
      id: contractorToUse.id,
      name: contractorToUse.name,
      mobile: assignment.mobile,
      specialization: contractorToUse.specialization,
    });
    refreshStoredData();

    const whatsappLink = generateWhatsAppLink(assignment);
    if (whatsappWindow) {
      whatsappWindow.location.href = whatsappLink;
    } else {
      window.open(whatsappLink, '_blank');
    }
    setSuccessMessage('Contractor assigned successfully and WhatsApp opened.');
    setSelectedContractorId(contractorToUse.id);
    setFormErrors(prev => ({ ...prev, issue: '' }));
  };

  const handleEditContractor = (contractor) => {
    setSuccessMessage('');
    setErrorMessage('');
    setEditingContractorId(contractor.id);
    setSelectedContractorId(contractor.id);
    setFormData({
      name: contractor.name,
      specialization: contractor.specialization,
      email: contractor.email,
      mobile: contractor.mobile,
      address: contractor.address,
      city: contractor.city,
      state: contractor.state,
      availability: contractor.availability,
      notes: contractor.notes,
    });
    setFormErrors({});
  };

  const handleDeleteContractor = (contractorId) => {
    deleteContractor(contractorId);
    refreshStoredData();
    if (selectedContractorId === contractorId) {
      setSelectedContractorId('');
    }
    if (editingContractorId === contractorId) {
      clearForm();
    }
    setSuccessMessage('Contractor deleted successfully.');
    setErrorMessage('');
  };

  const selectedContractorDetails = contractors.find(contractor => contractor.id === selectedContractorId) || null;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold text-gradient mb-2">Contractor Management</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage contractors, map complaints, and send assignment details over WhatsApp.</p>
        </div>
        {suggestedSpecialization && (
          <div className="rounded-2xl bg-blue-50 dark:bg-blue-900/20 px-4 py-3 text-sm font-semibold text-blue-700 dark:text-blue-300">
            Suggested specialization for selected complaint: {suggestedSpecialization}
          </div>
        )}
      </div>

      {successMessage && (
        <div className="mb-6 rounded-2xl border border-green-200 bg-green-50 px-4 py-3 text-green-700 dark:border-green-800 dark:bg-green-900/20 dark:text-green-300">
          {successMessage}
        </div>
      )}

      {errorMessage && (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300">
          {errorMessage}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-6">
          <form onSubmit={handleAssignContractor} className="glass-card rounded-3xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="rounded-2xl bg-gradient-to-br from-primary to-accent p-3 text-white shadow-lg">
                <Briefcase className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Contractor Form</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">Create or update contractor records with complete service details.</p>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold">Contractor Name</label>
                <input name="name" value={formData.name} onChange={handleInputChange} className="input-field" placeholder="Enter contractor name" />
                {formErrors.name && <p className="mt-1 text-sm text-red-500">{formErrors.name}</p>}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">Specialization Field</label>
                <select name="specialization" value={formData.specialization} onChange={handleInputChange} className="input-field">
                  <option value="">Select specialization</option>
                  {contractorSpecializations.map(option => <option key={option} value={option}>{option}</option>)}
                </select>
                {formErrors.specialization && <p className="mt-1 text-sm text-red-500">{formErrors.specialization}</p>}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">Email ID</label>
                <input name="email" value={formData.email} onChange={handleInputChange} className="input-field" placeholder="contractor@example.com" />
                {formErrors.email && <p className="mt-1 text-sm text-red-500">{formErrors.email}</p>}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">Mobile Number</label>
                <input name="mobile" value={formData.mobile} onChange={handleInputChange} className="input-field" placeholder="919876543210" />
                {formErrors.mobile && <p className="mt-1 text-sm text-red-500">{formErrors.mobile}</p>}
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold">Address</label>
                <input name="address" value={formData.address} onChange={handleInputChange} className="input-field" placeholder="Street, area, landmark" />
                {formErrors.address && <p className="mt-1 text-sm text-red-500">{formErrors.address}</p>}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">City</label>
                <input name="city" value={formData.city} onChange={handleInputChange} className="input-field" placeholder="Enter city" />
                {formErrors.city && <p className="mt-1 text-sm text-red-500">{formErrors.city}</p>}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">State</label>
                <input name="state" value={formData.state} onChange={handleInputChange} className="input-field" placeholder="Enter state" />
                {formErrors.state && <p className="mt-1 text-sm text-red-500">{formErrors.state}</p>}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">Availability Status</label>
                <select name="availability" value={formData.availability} onChange={handleInputChange} className="input-field">
                  <option value="Available">Available</option>
                  <option value="Busy">Busy</option>
                  <option value="On Leave">On Leave</option>
                </select>
                {formErrors.availability && <p className="mt-1 text-sm text-red-500">{formErrors.availability}</p>}
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold">Notes / Additional Information</label>
                <textarea name="notes" value={formData.notes} onChange={handleInputChange} className="input-field min-h-[120px]" placeholder="Share work scope, shift preferences, or priority handling notes" />
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button type="button" onClick={handleSaveContractor} className="btn-primary flex-1 inline-flex items-center justify-center gap-2">
                <Save className="h-5 w-5" />
                {editingContractorId ? 'Update Contractor' : 'Save Contractor'}
              </button>
              <button type="button" onClick={clearForm} className="btn-outline flex-1 inline-flex items-center justify-center gap-2">
                <PlusCircle className="h-5 w-5" />
                Clear Form
              </button>
              <button type="submit" className="btn-success flex-1 inline-flex items-center justify-center gap-2">
                <Send className="h-5 w-5" />
                Save & Send
              </button>
            </div>
          </form>

          <div className="glass-card rounded-3xl p-6">
            <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-2xl font-bold">Complaint Assignment</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">Select a complaint and assign a suitable contractor directly from this module.</p>
              </div>
              <div className="min-w-[280px]">
                <select value={selectedIssueId} onChange={(event) => { setSelectedIssueId(event.target.value); setFormErrors(prev => ({ ...prev, issue: '' })); }} className="input-field">
                  <option value="">Select complaint</option>
                  {issues.map(issue => (
                    <option key={issue.id} value={issue.id}>
                      #{issue.id} - {getComplaintTitle(issue)} - {issue.citizenName}
                    </option>
                  ))}
                </select>
                {formErrors.issue && <p className="mt-1 text-sm text-red-500">{formErrors.issue}</p>}
              </div>
            </div>

            <div className="mb-5">
              <label className="mb-2 block text-sm font-semibold">Select Existing Contractor</label>
              <select value={selectedContractorId} onChange={(event) => setSelectedContractorId(event.target.value)} className="input-field">
                <option value="">Select contractor</option>
                {sortedContractors.map(contractor => (
                  <option key={contractor.id} value={contractor.id}>
                    {contractor.name} - {contractor.specialization} - {contractor.availability}
                  </option>
                ))}
              </select>
            </div>

            {selectedIssue ? (
              <div className="grid gap-4 rounded-2xl border border-gray-200 bg-white/60 p-5 dark:border-gray-700 dark:bg-gray-800/60 md:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase text-gray-500">Complaint ID</p>
                  <p className="mt-1 font-bold">#{selectedIssue.id}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-gray-500">Complaint Type</p>
                  <p className="mt-1 font-bold">{getComplaintTypeLabel(selectedIssue)}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-gray-500">Complaint Title</p>
                  <p className="mt-1 font-bold">{getComplaintTitle(selectedIssue)}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-gray-500">Complaint Category</p>
                  <p className="mt-1 font-bold">{getIssueCategory(selectedIssue)}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-gray-500">Citizen Name / ID</p>
                  <p className="mt-1 font-bold">{selectedIssue.citizenName || selectedIssue.citizenId}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-gray-500">Submitted Date and Time</p>
                  <p className="mt-1 font-bold">{formatSubmittedAt(selectedIssue.reportedAt)}</p>
                </div>
                <div className="md:col-span-2">
                  <p className="text-xs font-semibold uppercase text-gray-500">Complaint Description</p>
                  <p className="mt-1 text-gray-700 dark:text-gray-300">{selectedIssue.description}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-gray-500">Issue Location</p>
                  <p className="mt-1 font-bold inline-flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 text-primary" />{selectedIssue.location?.address}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-gray-500">Coordinates</p>
                  <p className="mt-1 font-bold">{Number(selectedIssue.location?.lat || 0).toFixed(4)}, {Number(selectedIssue.location?.lng || 0).toFixed(4)}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-gray-500">Complaint Status</p>
                  <p className="mt-1 font-bold capitalize">{selectedIssue.status.replace('_', ' ')}</p>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-gray-300 p-6 text-center text-gray-500 dark:border-gray-700 dark:text-gray-400">
                Select a complaint to prepare contractor assignment details and WhatsApp message.
              </div>
            )}

            <div className="mt-5 flex justify-end">
              <button onClick={(event) => handleAssignContractor(event)} className="btn-success inline-flex items-center justify-center gap-2">
                <Send className="h-5 w-5" />
                Save and Send
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-card rounded-3xl p-6">
            <h2 className="mb-5 text-2xl font-bold">Contractor Records</h2>
            <div className="space-y-4">
              {sortedContractors.map(contractor => {
                const isSelected = selectedContractorId === contractor.id;
                const isSuggested = contractor.specialization === suggestedSpecialization;
                return (
                  <motion.div key={contractor.id} whileHover={{ y: -2 }} className={`rounded-2xl border p-4 transition ${isSelected ? 'border-primary bg-primary/5' : 'border-gray-200 dark:border-gray-700'} ${isSuggested ? 'ring-2 ring-emerald-400/40' : ''}`}>
                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-bold">{contractor.name}</h3>
                          {isSuggested && <span className="rounded-full bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-300">Suggested</span>}
                        </div>
                        <p className="text-sm font-semibold text-primary">{contractor.specialization}</p>
                        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{contractor.city}, {contractor.state}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{contractor.email}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{contractor.mobile}</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button onClick={() => setSelectedContractorId(contractor.id)} className="rounded-xl bg-gray-100 px-3 py-2 text-sm font-semibold hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 inline-flex items-center gap-2">
                          <Eye className="h-4 w-4" />View
                        </button>
                        <button onClick={() => handleEditContractor(contractor)} className="rounded-xl bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-300 inline-flex items-center gap-2">
                          <Edit className="h-4 w-4" />Edit
                        </button>
                        <button onClick={() => handleDeleteContractor(contractor.id)} className="rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-300 inline-flex items-center gap-2">
                          <Trash2 className="h-4 w-4" />Delete
                        </button>
                        <button onClick={(event) => { setSelectedContractorId(contractor.id); handleAssignContractor(event, contractor); }} className="rounded-xl bg-green-500 px-3 py-2 text-sm font-semibold text-white hover:bg-green-600 inline-flex items-center gap-2">
                          <MessageCircle className="h-4 w-4" />Send
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          <div className="glass-card rounded-3xl p-6">
            <h2 className="mb-5 text-2xl font-bold">Selected Contractor</h2>
            {selectedContractorDetails ? (
              <div className="space-y-4">
                <div className="rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="rounded-2xl bg-gradient-to-br from-primary to-accent p-3 text-white">
                      <UserCheck className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold">{selectedContractorDetails.name}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{selectedContractorDetails.specialization}</p>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                    <p className="inline-flex items-center gap-2"><Phone className="h-4 w-4 text-primary" />{selectedContractorDetails.mobile}</p>
                    <p>{selectedContractorDetails.email}</p>
                    <p>{selectedContractorDetails.address}</p>
                    <p>{selectedContractorDetails.city}, {selectedContractorDetails.state}</p>
                    <p>Status: <span className="font-semibold">{selectedContractorDetails.availability}</span></p>
                    {selectedContractorDetails.notes && <p>Notes: {selectedContractorDetails.notes}</p>}
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-gray-300 p-6 text-center text-gray-500 dark:border-gray-700 dark:text-gray-400">
                Use View to inspect a contractor record before assignment.
              </div>
            )}
          </div>

          <div className="glass-card rounded-3xl p-6">
            <h2 className="mb-5 text-2xl font-bold">Assignment History</h2>
            <div className="space-y-4 max-h-[420px] overflow-y-auto pr-1">
              {assignments.slice().reverse().map(assignment => (
                <div key={assignment.id} className="rounded-2xl border border-gray-200 p-4 dark:border-gray-700">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold">{assignment.contractorName}</h3>
                      <p className="text-sm text-primary">{assignment.specialization}</p>
                    </div>
                    <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-900/20 dark:text-blue-300">{assignment.status}</span>
                  </div>
                  <div className="mt-3 space-y-1 text-sm text-gray-600 dark:text-gray-400">
                    <p>Complaint: {assignment.complaintTitle}</p>
                    <p>Citizen: {assignment.citizenName}</p>
                    <p>Location: {assignment.location}</p>
                    <p>Coordinates: {assignment.coordinates.latitude}, {assignment.coordinates.longitude}</p>
                    <p>Submitted: {formatSubmittedAt(assignment.submittedAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContractorPage;