const CONTRACTORS_KEY = 'nagar_seva_contractors';
const ASSIGNMENTS_KEY  = 'nagar_seva_contractor_assignments';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

export const contractorSpecializations = [
  'Road Repair',
  'Electrician',
  'Plumbing',
  'Water Supply Repair',
  'Garbage Collection',
  'Street Light Repair',
  'Drainage Repair',
  'Building Maintenance',
  'Cleaning Services',
  'Tree Cutting / Garden Maintenance',
  'Other',
];

export const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());

export const normalizeMobile = (mobile) => String(mobile).replace(/\D/g, '');

export const toInternationalMobile = (mobile) => {
  const d = normalizeMobile(mobile);
  if (d.length === 10) return `91${d}`;
  if (d.length === 11 && d.startsWith('0')) return `91${d.slice(1)}`;
  return d;
};

// Accept 10-digit local (will be prefixed), or 12-13 digit international
export const validateMobile = (mobile) => {
  const d = normalizeMobile(mobile);
  return d.length >= 10 && d.length <= 15;
};

// ---------------------------------------------------------------------------
// Raw read/write — always returns a safe array
// ---------------------------------------------------------------------------

const readContractors = () => {
  try {
    const raw = localStorage.getItem(CONTRACTORS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.contractors)) return parsed.contractors;
    // Legacy: stored as bare array
    if (Array.isArray(parsed)) return parsed;
    return [];
  } catch {
    return [];
  }
};

const writeContractors = (list) => {
  try {
    localStorage.setItem(CONTRACTORS_KEY, JSON.stringify({ contractors: list }));
  } catch (err) {
    console.error('[contractorStorage] write failed:', err);
  }
};

const readAssignments = () => {
  try {
    const raw = localStorage.getItem(ASSIGNMENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.assignments)) return parsed.assignments;
    if (Array.isArray(parsed)) return parsed;
    return [];
  } catch {
    return [];
  }
};

const writeAssignments = (list) => {
  try {
    localStorage.setItem(ASSIGNMENTS_KEY, JSON.stringify({ assignments: list }));
  } catch (err) {
    console.error('[contractorStorage] write assignments failed:', err);
  }
};

const createContractorId = () => `ctr-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

// ---------------------------------------------------------------------------
// Init (just ensures keys exist)
// ---------------------------------------------------------------------------

export const initializeContractorStorage = () => {
  if (!localStorage.getItem(CONTRACTORS_KEY)) writeContractors([]);
  if (!localStorage.getItem(ASSIGNMENTS_KEY))  writeAssignments([]);
};

// ---------------------------------------------------------------------------
// Contractor CRUD
// ---------------------------------------------------------------------------

export const getContractors = () => readContractors();

/** @deprecated use getContractors directly */
export const getContractorsData = () => ({ contractors: readContractors() });

export const saveContractor = (contractorData) => {
  const list = readContractors();
  const normalizedEmail = contractorData.email.trim().toLowerCase();
  const normalizedMobile = normalizeMobile(contractorData.mobile);
  const timestamp = new Date().toISOString();

  const record = {
    id: createContractorId(),
    name: contractorData.name.trim(),
    specialization: contractorData.specialization,
    email: normalizedEmail,
    mobile: normalizedMobile,
    address: contractorData.address.trim(),
    city: contractorData.city.trim(),
    state: contractorData.state.trim(),
    availability: contractorData.availability || 'Available',
    notes: (contractorData.notes || '').trim(),
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  list.push(record);

  writeContractors(list);
  return record;
};

export const updateContractor = (contractorId, contractorData) => {
  const list = readContractors();
  const idx  = list.findIndex((c) => c.id === contractorId);
  if (idx < 0) return null;

  list[idx] = {
    ...list[idx],
    name:           contractorData.name.trim(),
    specialization: contractorData.specialization,
    email:          contractorData.email.trim().toLowerCase(),
    mobile:         normalizeMobile(contractorData.mobile),
    address:        contractorData.address.trim(),
    city:           contractorData.city.trim(),
    state:          contractorData.state.trim(),
    availability:   contractorData.availability,
    notes:          (contractorData.notes || '').trim(),
    updatedAt:      new Date().toISOString(),
  };

  writeContractors(list);
  return list[idx];
};

export const deleteContractor = (contractorId) => {
  const list = readContractors().filter((c) => c.id !== contractorId);
  writeContractors(list);
};

// ---------------------------------------------------------------------------
// Assignment CRUD
// ---------------------------------------------------------------------------

export const getAssignments = () => readAssignments();

/** @deprecated */
export const getAssignmentsData = () => ({ assignments: readAssignments() });

export const saveContractorAssignment = (assignmentData) => {
  const list = readAssignments();
  const record = { id: `asn-${Date.now()}`, ...assignmentData };
  list.push(record);
  writeAssignments(list);
  return record;
};

// ---------------------------------------------------------------------------
// Complaint / WhatsApp helpers
// ---------------------------------------------------------------------------

export const hasValidComplaintDetails = (issue) =>
  Boolean(issue?.id && issue?.description && issue?.location?.address);

export const getIssueCategory = (issue) => {
  const map = {
    pothole:       'Road Repair',
    garbage:       'Garbage Collection',
    streetlight:   'Street Light Repair',
    water_leakage: 'Water Supply Repair',
    other:         'Other',
  };
  return map[issue?.type] || 'Other';
};

export const getComplaintTitle = (issue) => {
  if (!issue) return '';
  if (issue.customTypeLabel?.trim()) return issue.customTypeLabel.trim();
  const map = { pothole: 'Road Damage', garbage: 'Garbage Issue', streetlight: 'Street Light Fault', water_leakage: 'Water Leakage', other: 'Civic Complaint' };
  return map[issue.type] || 'Civic Complaint';
};

export const getComplaintTypeLabel = (issue) => {
  if (!issue) return '';
  if (issue.customTypeLabel?.trim()) return issue.customTypeLabel.trim();
  const map = { pothole: 'Pothole', garbage: 'Garbage', streetlight: 'Streetlight', water_leakage: 'Water Leakage', other: 'Other' };
  return map[issue.type] || issue.type || 'Issue';
};

export const formatSubmittedAt = (submittedAt) => {
  if (!submittedAt) return 'N/A';
  return new Date(submittedAt).toLocaleString('en-IN', {
    year: 'numeric', month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit',
  });
};

export const formatWhatsappMessage = (assignment) => [
  'Hello, you have been assigned a new municipal complaint.',
  '',
  `Contractor Name: ${assignment.contractorName}`,
  `Complaint ID: #${assignment.complaintId}`,
  `Type: ${assignment.complaintType}`,
  `Description: ${assignment.description}`,
  `Citizen: ${assignment.citizenName}`,
  `Location: ${assignment.location}`,
  `Date and Time: ${formatSubmittedAt(assignment.submittedAt)}`,
  `Status: ${assignment.status}`,
  '',
  'Please review and take necessary action.',
].join('\n');

export const buildWhatsappLink = (mobile, message) => {
  const phone = toInternationalMobile(mobile);
  return `https://web.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`;
};


