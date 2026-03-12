export const issueTypes = [
  { id: 'pothole', label: 'Pothole', icon: '🕳️', color: 'bg-orange-500', gradient: 'from-orange-400 to-red-500' },
  { id: 'garbage', label: 'Garbage', icon: '🗑️', color: 'bg-green-500', gradient: 'from-green-400 to-emerald-500' },
  { id: 'streetlight', label: 'Streetlight', icon: '💡', color: 'bg-yellow-500', gradient: 'from-yellow-400 to-amber-500' },
  { id: 'water_leakage', label: 'Water Leakage', icon: '💧', color: 'bg-blue-500', gradient: 'from-blue-400 to-cyan-500' },
  { id: 'other', label: 'Other (Custom)', icon: '✍️', color: 'bg-gray-500', gradient: 'from-gray-400 to-gray-600' },
];

export const workers = [
  { id: 'w1', name: 'Rajesh Kumar', department: 'Roads & Infrastructure', phone: '+91 98765 43210' },
  { id: 'w2', name: 'Priya Sharma', department: 'Sanitation', phone: '+91 98765 43211' },
  { id: 'w3', name: 'Amit Patel', department: 'Electrical', phone: '+91 98765 43212' },
  { id: 'w4', name: 'Sunita Desai', department: 'Water Works', phone: '+91 98765 43213' },
  { id: 'w5', name: 'Vikram Singh', department: 'General Maintenance', phone: '+91 98765 43214' },
];

export const badges = [
  {
    id: 'active_citizen',
    name: 'Active Citizen',
    description: 'Report your first issue',
    requirement: 1,
    icon: '🌟',
    color: 'from-blue-400 to-blue-600',
  },
  {
    id: 'community_guardian',
    name: 'Community Guardian',
    description: 'Report 5 civic issues',
    requirement: 5,
    icon: '🛡️',
    color: 'from-purple-400 to-purple-600',
  },
  {
    id: 'city_hero',
    name: 'City Hero',
    description: 'Report 10 civic issues',
    requirement: 10,
    icon: '🏆',
    color: 'from-yellow-400 to-orange-600',
  },
];

export const statusSteps = [
  { id: 'pending', label: 'Pending', icon: '📝', color: 'text-blue-500', bgColor: 'bg-blue-500' },
  { id: 'assigned', label: 'Assigned', icon: '👤', color: 'text-purple-500', bgColor: 'bg-purple-500' },
  { id: 'in_progress', label: 'In Progress', icon: '🔧', color: 'text-orange-500', bgColor: 'bg-orange-500' },
  { id: 'resolved', label: 'Resolved', icon: '✅', color: 'text-green-500', bgColor: 'bg-green-500' },
];

// City bounds for map
export const cityBounds = {
  north: 19.08,
  south: 19.07,
  east: 72.88,
  west: 72.87,
};

// Demo credentials
export const DEMO_CREDENTIALS = {
  citizen: {
    username: 'demo',
    password: 'demo',
  },
  admin: {
    username: 'admin',
    password: 'admin123',
  },
};
