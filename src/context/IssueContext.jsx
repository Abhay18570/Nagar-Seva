import React, { createContext, useContext, useEffect, useState } from 'react';

const ISSUES_STORAGE_KEY = 'issues';
const LEGACY_ISSUES_STORAGE_KEY = 'nagar_seva_issues';
const CITIZENS_STORAGE_KEY = 'issueCitizens';
const LEGACY_CITIZENS_STORAGE_KEY = 'nagar_seva_issue_citizens';
const CITIZEN_NOTIFICATIONS_STORAGE_KEY = 'notifications';

const DUMMY_ISSUE_DESCRIPTIONS = new Set([
  'Large pothole near school causing traffic issues',
  'Overflowing garbage bins attracting stray animals',
  'Street light not working, safety concern at night',
]);

const DUMMY_ISSUE_ADDRESSES = new Set([
  'MG Road, Near City School',
  'Park Street Junction',
  'Lake View Road',
]);

const DUMMY_CITIZEN_IDS = new Set(['c1', 'c2', 'c3']);

const IssueContext = createContext();

const readJson = (primaryKey, fallbackValue, legacyKey) => {
  try {
    const primaryValue = localStorage.getItem(primaryKey);
    if (primaryValue) {
      return JSON.parse(primaryValue);
    }

    if (legacyKey) {
      const legacyValue = localStorage.getItem(legacyKey);
      if (legacyValue) {
        return JSON.parse(legacyValue);
      }
    }
  } catch (error) {
    console.error(`Failed to read storage for ${primaryKey}:`, error);
  }

  return fallbackValue;
};

const writeJson = (storageKey, data) => {
  try {
    localStorage.setItem(storageKey, JSON.stringify(data));
  } catch (error) {
    console.error(`Failed to write storage for ${storageKey}:`, error);
  }
};

const normalizeStatus = (status) => {
  const normalized = String(status || 'pending').trim().toLowerCase();

  if (normalized === 'reported') return 'pending';
  if (normalized === 'in progress') return 'in_progress';
  if (normalized === 'assigned') return 'assigned';
  if (normalized === 'in_progress') return 'in_progress';
  if (normalized === 'resolved') return 'resolved';
  return 'pending';
};

const looksLikeDummyIssue = (issue) => {
  const issueId = String(issue?.id || '').replace(/^#/, '');
  const address = issue?.location?.address || issue?.location || '';

  return (
    (['1', '2', '3'].includes(issueId) && DUMMY_ISSUE_DESCRIPTIONS.has(issue?.description)) ||
    DUMMY_ISSUE_ADDRESSES.has(address)
  );
};

const sanitizeIssue = (issue) => {
  if (!issue || (!issue.id && !issue.description)) return null;
  if (looksLikeDummyIssue(issue)) return null;

  const createdAt = issue.createdAt || issue.reportedAt || new Date().toISOString();
  const updatedAt = issue.updatedAt || createdAt;
  const location = issue.location || {};
  const lat = Number(location.lat ?? location.latitude ?? 0);
  const lng = Number(location.lng ?? location.longitude ?? 0);

  return {
    id: String(issue.id || Date.now()).replace(/^#/, ''),
    type: issue.type || 'other',
    customTypeLabel: issue.customTypeLabel || '',
    description: issue.description || '',
    citizenId: issue.citizenId || null,
    citizenName: issue.citizenName || 'Citizen',
    citizenEmail: issue.citizenEmail || null,
    location: {
      lat,
      lng,
      address: location.address || 'Location not available',
    },
    coordinates: issue.coordinates || {
      latitude: lat.toFixed(4),
      longitude: lng.toFixed(4),
    },
    status: normalizeStatus(issue.status),
    assignedContractorId: issue.assignedContractorId || issue.assignedTo || null,
    assignedContractorName: issue.assignedContractorName || issue.assignedWorker || null,
    assignedContractorMobile: issue.assignedContractorMobile || null,
    assignedContractorSpecialization: issue.assignedContractorSpecialization || null,
    imageUrl: issue.imageUrl || null,
    afterImageUrl: issue.afterImageUrl || null,
    createdAt,
    updatedAt,
    reportedAt: createdAt,
    resolvedAt: issue.resolvedAt || null,
  };
};

const getIssuesFromStorage = () => {
  const storedValue = readJson(ISSUES_STORAGE_KEY, [], LEGACY_ISSUES_STORAGE_KEY);
  const rawIssues = Array.isArray(storedValue)
    ? storedValue
    : Array.isArray(storedValue?.issues)
      ? storedValue.issues
      : [];

  return rawIssues
    .map(sanitizeIssue)
    .filter(Boolean)
    .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));
};

const saveIssuesToStorage = (issues) => {
  writeJson(ISSUES_STORAGE_KEY, { issues });
  localStorage.removeItem(LEGACY_ISSUES_STORAGE_KEY);
};

const getCitizensFromStorage = () => {
  const storedValue = readJson(CITIZENS_STORAGE_KEY, [], LEGACY_CITIZENS_STORAGE_KEY);
  const rawCitizens = Array.isArray(storedValue)
    ? storedValue
    : Array.isArray(storedValue?.citizens)
      ? storedValue.citizens
      : [];

  return rawCitizens.filter((citizen) => {
    if (!citizen) return false;
    return !DUMMY_CITIZEN_IDS.has(citizen.id);
  });
};

const saveCitizensToStorage = (citizens) => {
  writeJson(CITIZENS_STORAGE_KEY, { citizens });
  localStorage.removeItem(LEGACY_CITIZENS_STORAGE_KEY);
};

const getCitizenNotificationsFromStorage = () => {
  const storedValue = readJson(CITIZEN_NOTIFICATIONS_STORAGE_KEY, []);
  const rawNotifications = Array.isArray(storedValue)
    ? storedValue
    : Array.isArray(storedValue?.notifications)
      ? storedValue.notifications
      : [];

  return rawNotifications
    .filter(Boolean)
    .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));
};

const saveCitizenNotificationsToStorage = (notifications) => {
  writeJson(CITIZEN_NOTIFICATIONS_STORAGE_KEY, { notifications });
};

const createToastId = () => `toast-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const createCitizenNotificationId = () => `notif-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const useIssues = () => {
  const context = useContext(IssueContext);
  if (!context) throw new Error('useIssues must be used within IssueProvider');
  return context;
};

export const IssueProvider = ({ children }) => {
  const [issues, setIssues] = useState(() => getIssuesFromStorage());
  const [citizens, setCitizens] = useState(() => getCitizensFromStorage());
  const [notifications, setNotifications] = useState([]);
  const [citizenNotifications, setCitizenNotifications] = useState(() => getCitizenNotificationsFromStorage());

  useEffect(() => {
    saveIssuesToStorage(issues);
  }, [issues]);

  useEffect(() => {
    saveCitizensToStorage(citizens);
  }, [citizens]);

  useEffect(() => {
    saveCitizenNotificationsToStorage(citizenNotifications);
  }, [citizenNotifications]);

  useEffect(() => {
    saveIssuesToStorage(issues);
    saveCitizensToStorage(citizens);
    saveCitizenNotificationsToStorage(citizenNotifications);
  }, []);

  const addNotification = (message, type = 'info') => {
    const toast = {
      id: createToastId(),
      message,
      type,
      timestamp: new Date().toISOString(),
    };

    setNotifications((prev) => [toast, ...prev]);

    setTimeout(() => {
      setNotifications((prev) => prev.filter((item) => item.id !== toast.id));
    }, 5000);
  };

  const removeNotification = (id) => {
    setNotifications((prev) => prev.filter((item) => item.id !== id));
  };

  const upsertCitizen = (reporter) => {
    if (!reporter?.id) return;

    setCitizens((prev) => {
      const record = {
        id: reporter.id,
        name: reporter.name || 'Citizen',
        email: reporter.email || null,
      };

      const exists = prev.some((citizen) => citizen.id === reporter.id);
      if (!exists) {
        return [...prev, record];
      }

      return prev.map((citizen) => (
        citizen.id === reporter.id ? { ...citizen, ...record } : citizen
      ));
    });
  };

  const addCitizenNotification = (issue, message) => {
    const notification = {
      id: createCitizenNotificationId(),
      citizenId: issue.citizenId || null,
      citizenEmail: issue.citizenEmail || null,
      complaintId: `#${issue.id}`,
      message,
      read: false,
      createdAt: new Date().toISOString(),
    };

    setCitizenNotifications((prev) => [notification, ...prev]);
    return notification;
  };

  const addIssue = (issueData, reporter) => {
    const timestamp = new Date().toISOString();
    const reporterData = {
      id: reporter?.id || null,
      name: reporter?.name || 'Citizen',
      email: reporter?.email || null,
    };

    const newIssue = sanitizeIssue({
      id: Date.now().toString(),
      ...issueData,
      citizenId: reporterData.id,
      citizenName: reporterData.name,
      citizenEmail: reporterData.email,
      status: 'pending',
      assignedContractorId: null,
      assignedContractorName: null,
      assignedContractorMobile: null,
      assignedContractorSpecialization: null,
      createdAt: timestamp,
      updatedAt: timestamp,
      reportedAt: timestamp,
    });

    upsertCitizen(reporterData);
    setIssues((prev) => [newIssue, ...prev]);
    addNotification('Complaint submitted successfully.', 'success');
    return newIssue;
  };

  const updateIssueStatus = (issueId, nextStatus, extraData = {}) => {
    const normalizedStatus = normalizeStatus(nextStatus);
    const currentIssue = issues.find((issue) => issue.id === issueId);

    if (!currentIssue) return null;

    const now = new Date().toISOString();
    const updatedIssue = {
      ...currentIssue,
      ...extraData,
      status: normalizedStatus,
      updatedAt: now,
      resolvedAt: normalizedStatus === 'resolved' ? now : currentIssue.resolvedAt,
    };

    setIssues((prev) => prev.map((issue) => (issue.id === issueId ? updatedIssue : issue)));

    if (normalizedStatus === 'assigned') {
      addCitizenNotification(updatedIssue, `A contractor has been assigned to your complaint for ${updatedIssue.customTypeLabel || updatedIssue.type}.`);
      addNotification('Issue assigned successfully.', 'success');
    }

    if (normalizedStatus === 'in_progress') {
      addCitizenNotification(updatedIssue, `Work has started on your complaint for ${updatedIssue.customTypeLabel || updatedIssue.type}.`);
      addNotification('Issue moved to in progress.', 'info');
    }

    if (normalizedStatus === 'resolved' && currentIssue.status !== 'resolved') {
      addCitizenNotification(updatedIssue, `Your complaint for ${updatedIssue.customTypeLabel || updatedIssue.type} has been marked as resolved by admin.`);
      addNotification('Issue marked as resolved.', 'success');
    }

    return updatedIssue;
  };

  const markIssueAsResolved = (issueId) => updateIssueStatus(issueId, 'resolved');

  const assignContractorToIssue = (issueId, contractor) => {
    return updateIssueStatus(issueId, 'assigned', {
      assignedContractorId: contractor.id,
      assignedContractorName: contractor.name,
      assignedContractorMobile: contractor.mobile,
      assignedContractorSpecialization: contractor.specialization,
    });
  };

  const addAfterImage = (issueId, afterImageUrl) => {
    const currentIssue = issues.find((issue) => issue.id === issueId);
    if (!currentIssue) return null;

    const updatedIssue = {
      ...currentIssue,
      afterImageUrl,
      updatedAt: new Date().toISOString(),
    };

    setIssues((prev) => prev.map((issue) => (issue.id === issueId ? updatedIssue : issue)));
    return updatedIssue;
  };

  const getCitizenIssues = (citizenId, citizenEmail) => {
    return issues
      .filter((issue) => issue.citizenId === citizenId || (citizenEmail && issue.citizenEmail === citizenEmail))
      .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));
  };

  const getCitizenNotifications = (citizenId, citizenEmail) => {
    return citizenNotifications.filter(
      (notification) => notification.citizenId === citizenId || (citizenEmail && notification.citizenEmail === citizenEmail)
    );
  };

  const getCitizenData = (citizenId, citizenEmail) => {
    const citizenIssues = getCitizenIssues(citizenId, citizenEmail);
    const citizenRecord = citizens.find(
      (citizen) => citizen.id === citizenId || (citizenEmail && citizen.email === citizenEmail)
    );
    const resolvedCount = citizenIssues.filter((issue) => issue.status === 'resolved').length;

    return {
      id: citizenId,
      name: citizenRecord?.name || citizenIssues[0]?.citizenName || 'Citizen',
      email: citizenRecord?.email || citizenEmail || null,
      reportsCount: citizenIssues.length,
      points: (citizenIssues.length * 100) + (resolvedCount * 50),
    };
  };

  const getEarnedBadges = (citizenId, citizenEmail) => {
    const citizen = getCitizenData(citizenId, citizenEmail);
    const badges = [];

    if (citizen.reportsCount >= 1) badges.push('active_citizen');
    if (citizen.reportsCount >= 5) badges.push('community_guardian');
    if (citizen.reportsCount >= 10) badges.push('city_hero');

    return badges;
  };

  const value = {
    issues,
    citizens,
    notifications,
    citizenNotifications,
    addIssue,
    updateIssueStatus,
    markIssueAsResolved,
    assignContractorToIssue,
    addAfterImage,
    addNotification,
    addCitizenNotification,
    removeNotification,
    getCitizenData,
    getCitizenIssues,
    getCitizenNotifications,
    getEarnedBadges,
  };

  return <IssueContext.Provider value={value}>{children}</IssueContext.Provider>;
};
