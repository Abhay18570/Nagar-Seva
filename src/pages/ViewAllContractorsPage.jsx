import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Briefcase, Edit, Mail, MapPin, Phone, PlusCircle,
  Search, Trash2, UserCheck, X,
} from 'lucide-react';
import {
  contractorSpecializations,
  deleteContractor,
  getContractors,
  initializeContractorStorage,
  saveContractor,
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

const ViewAllContractorsPage = () => {
  const [contractors, setContractors] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingContractorId, setEditingContractorId] = useState(null);
  const [formData, setFormData] = useState(emptyContractorForm);
  const [formErrors, setFormErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSpecialization, setFilterSpecialization] = useState('');

  const refreshContractors = () => {
    setContractors(getContractors());
  };

  useEffect(() => {
    initializeContractorStorage();
    refreshContractors();
  }, []);

  const resetModal = () => {
    setIsModalOpen(false);
    setEditingContractorId(null);
    setFormData(emptyContractorForm);
    setFormErrors({});
  };

  const openAddModal = () => {
    setSuccessMessage('');
    setEditingContractorId(null);
    setFormData(emptyContractorForm);
    setFormErrors({});
    setIsModalOpen(true);
  };

  const openEditModal = (contractor) => {
    setSuccessMessage('');
    setEditingContractorId(contractor.id);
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
    setIsModalOpen(true);
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setFormErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validateForm = () => {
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

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validateForm()) return;

    if (editingContractorId) {
      updateContractor(editingContractorId, formData);
      setSuccessMessage('Contractor updated successfully.');
    } else {
      saveContractor(formData);
      setSuccessMessage('Contractor saved successfully.');
    }

    refreshContractors();
    resetModal();
  };

  const handleDelete = (contractorId) => {
    deleteContractor(contractorId);
    refreshContractors();
    setSuccessMessage('Contractor deleted successfully.');
  };

  // Filtered list recomputed whenever data or filters change
  const filteredContractors = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return contractors.filter((c) => {
      const matchesSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.state.toLowerCase().includes(q);
      const matchesSpec = !filterSpecialization || c.specialization === filterSpecialization;
      return matchesSearch && matchesSpec;
    });
  }, [contractors, searchQuery, filterSpecialization]);

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="mb-2 text-4xl font-bold text-gradient">View All Contractors</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage all contractor records from a single place.
          </p>
        </div>
        <button onClick={openAddModal} className="btn-primary inline-flex items-center justify-center gap-2">
          <PlusCircle className="h-5 w-5" />Add Contractor
        </button>
      </div>

      {/* Summary */}
      <div className="mb-6 rounded-3xl border border-blue-100 bg-blue-50/80 px-5 py-4 text-blue-800 dark:border-blue-900/40 dark:bg-blue-900/20 dark:text-blue-200">
        <p className="text-sm font-semibold">Saved Contractors: {contractors.length}</p>
        <p className="mt-1 text-sm opacity-90">
          All saved contractor records will appear below. Use Add Contractor to create a new record.
        </p>
      </div>

      {/* Success toast */}
      {successMessage && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex items-center justify-between rounded-2xl border border-green-200 bg-green-50 px-4 py-3 text-green-700 dark:border-green-800 dark:bg-green-900/20 dark:text-green-300"
        >
          <span>{successMessage}</span>
          <button onClick={() => setSuccessMessage('')} className="ml-4 text-green-500 hover:text-green-700">
            <X className="h-4 w-4" />
          </button>
        </motion.div>
      )}

      {/* Search + Filter bar */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, email, city…"
            className="input-field pl-9"
          />
        </div>
        <select
          value={filterSpecialization}
          onChange={(e) => setFilterSpecialization(e.target.value)}
          className="input-field sm:w-64"
        >
          <option value="">All Specializations</option>
          {contractorSpecializations.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        {(searchQuery || filterSpecialization) && (
          <button
            onClick={() => { setSearchQuery(''); setFilterSpecialization(''); }}
            className="inline-flex items-center gap-1 rounded-xl bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300"
          >
            <X className="h-4 w-4" />Clear
          </button>
        )}
      </div>

      {/* Section heading */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-2xl font-bold">Saved Contractors</h2>
        {filteredContractors.length !== contractors.length && (
          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
            Showing {filteredContractors.length} of {contractors.length}
          </span>
        )}
      </div>

      {/* Empty state */}
      {contractors.length === 0 && (
        <div className="mb-6 rounded-3xl border border-dashed border-gray-300 bg-white/60 px-6 py-12 text-center dark:border-gray-700 dark:bg-gray-800/40">
          <Briefcase className="mx-auto mb-3 h-10 w-10 text-gray-300 dark:text-gray-600" />
          <p className="font-semibold text-gray-500 dark:text-gray-400">No contractors saved yet.</p>
          <p className="mt-1 text-sm text-gray-400 dark:text-gray-500">
            Click <strong>Add Contractor</strong> above, fill the form, then click <strong>Save Contractor</strong>.
          </p>
        </div>
      )}

      {/* No results from filter */}
      {contractors.length > 0 && filteredContractors.length === 0 && (
        <div className="mb-6 rounded-3xl border border-dashed border-gray-300 bg-white/60 px-6 py-8 text-center text-gray-500 dark:border-gray-700 dark:bg-gray-800/40 dark:text-gray-400">
          No contractors match your search.
        </div>
      )}

      {/* Contractor cards */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filteredContractors.map((contractor) => (
          <motion.div key={contractor.id} whileHover={{ y: -4 }} className="glass-card rounded-3xl p-6">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-gradient-to-br from-primary to-accent p-3 text-white shadow-lg">
                  <Briefcase className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">{contractor.name}</h2>
                  <p className="text-sm font-semibold text-primary">{contractor.specialization}</p>
                </div>
              </div>
              <span
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                  contractor.availability === 'Available'
                    ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-300'
                    : 'bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-300'
                }`}
              >
                {contractor.availability}
              </span>
            </div>

            <div className="space-y-1.5 text-sm text-gray-600 dark:text-gray-400">
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-primary" />{contractor.email}
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-primary" />{contractor.mobile}
              </p>
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>{contractor.address}, {contractor.city}, {contractor.state}</span>
              </p>
              {contractor.notes && (
                <p className="mt-1 rounded-xl bg-gray-50 px-3 py-2 text-xs dark:bg-gray-800">
                  {contractor.notes}
                </p>
              )}
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <button
                onClick={() => openEditModal(contractor)}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-300"
              >
                <Edit className="h-4 w-4" />Edit
              </button>
              <button
                onClick={() => handleDelete(contractor.id)}
                className="inline-flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-300"
              >
                <Trash2 className="h-4 w-4" />Delete
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Add / Edit modal */}
      {isModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={resetModal}
        >
          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl dark:bg-gray-900"
          >
            {/* Modal header */}
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5 dark:border-gray-800">
              <div>
                <h2 className="text-2xl font-bold">
                  {editingContractorId ? 'Edit Contractor' : 'Add Contractor'}
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Fill in the contractor details and click Save Contractor.
                </p>
              </div>
              <button
                type="button"
                onClick={resetModal}
                className="rounded-xl bg-gray-100 p-2 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form — scrollable body + sticky footer */}
            <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
              <div className="grid flex-1 gap-5 overflow-y-auto px-6 py-6 md:grid-cols-2">
                {/* Name */}
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">
                    Contractor Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="e.g. Ramesh Patil"
                  />
                  {formErrors.name && <p className="mt-1 text-xs text-red-500">{formErrors.name}</p>}
                </div>

                {/* Specialization */}
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">
                    Specialization <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="specialization"
                    value={formData.specialization}
                    onChange={handleInputChange}
                    className="input-field"
                  >
                    <option value="">Select specialization</option>
                    {contractorSpecializations.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                  {formErrors.specialization && <p className="mt-1 text-xs text-red-500">{formErrors.specialization}</p>}
                </div>

                {/* Email */}
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">
                    Email ID <span className="text-red-500">*</span>
                  </label>
                  <input
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="contractor@example.com"
                  />
                  {formErrors.email && <p className="mt-1 text-xs text-red-500">{formErrors.email}</p>}
                </div>

                {/* Mobile */}
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">
                    Mobile Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    name="mobile"
                    value={formData.mobile}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="91XXXXXXXXXX (with country code)"
                  />
                  {formErrors.mobile && <p className="mt-1 text-xs text-red-500">{formErrors.mobile}</p>}
                </div>

                {/* Address */}
                <div className="md:col-span-2">
                  <label className="mb-1.5 block text-sm font-semibold">
                    Address / Street / Landmark <span className="text-red-500">*</span>
                  </label>
                  <input
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="Street, area, landmark"
                  />
                  {formErrors.address && <p className="mt-1 text-xs text-red-500">{formErrors.address}</p>}
                </div>

                {/* City */}
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">
                    City <span className="text-red-500">*</span>
                  </label>
                  <input
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="Enter city"
                  />
                  {formErrors.city && <p className="mt-1 text-xs text-red-500">{formErrors.city}</p>}
                </div>

                {/* State */}
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">
                    State <span className="text-red-500">*</span>
                  </label>
                  <input
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="Enter state"
                  />
                  {formErrors.state && <p className="mt-1 text-xs text-red-500">{formErrors.state}</p>}
                </div>

                {/* Availability */}
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">Availability Status</label>
                  <select
                    name="availability"
                    value={formData.availability}
                    onChange={handleInputChange}
                    className="input-field"
                  >
                    <option value="Available">Available</option>
                    <option value="Busy">Busy</option>
                    <option value="On Leave">On Leave</option>
                  </select>
                </div>

                {/* Notes */}
                <div className="md:col-span-2">
                  <label className="mb-1.5 block text-sm font-semibold">Notes / Additional Information</label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    rows={3}
                    className="input-field resize-none"
                    placeholder="Any extra details about this contractor"
                  />
                </div>
              </div>

              {/* Sticky footer with action buttons */}
              <div className="flex shrink-0 flex-col gap-3 border-t border-gray-200 bg-white px-6 py-4 sm:flex-row sm:justify-end dark:border-gray-800 dark:bg-gray-900">
                <button type="button" onClick={resetModal} className="btn-outline">
                  Cancel
                </button>
                <button type="submit" className="btn-primary inline-flex items-center justify-center gap-2">
                  <UserCheck className="h-5 w-5" />
                  {editingContractorId ? 'Update Contractor' : 'Save Contractor'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

export default ViewAllContractorsPage;