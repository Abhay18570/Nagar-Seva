import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Target, TrendingUp } from 'lucide-react';
import { useIssues } from '../context/IssueContext';
import { useAuth } from '../context/AuthContext';
import { badges } from '../data/mockData';

const BadgesPage = () => {
  const { getCitizenData, getEarnedBadges } = useIssues();
  const { user } = useAuth();
  const citizen = getCitizenData(user?.id, user?.email);
  const earnedBadges = getEarnedBadges(user?.id, user?.email);

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-8">
          <Trophy className="w-12 h-12 text-yellow-500" />
          <h1 className="text-4xl font-bold text-gradient">Your Achievements</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <motion.div whileHover={{ y: -5 }} className="glass-card p-6 rounded-2xl">
            <Target className="w-8 h-8 text-blue-500 mb-3" />
            <div className="text-3xl font-bold text-blue-500 mb-1">{citizen?.reportsCount || 0}</div>
            <p className="font-semibold">Total Reports</p>
          </motion.div>
          
          <motion.div whileHover={{ y: -5 }} className="glass-card p-6 rounded-2xl">
            <TrendingUp className="w-8 h-8 text-purple-500 mb-3" />
            <div className="text-3xl font-bold text-purple-500 mb-1">{citizen?.points || 0}</div>
            <p className="font-semibold">Total Points</p>
          </motion.div>

          <motion.div whileHover={{ y: -5 }} className="glass-card p-6 rounded-2xl">
            <Trophy className="w-8 h-8 text-yellow-500 mb-3" />
            <div className="text-3xl font-bold text-yellow-500 mb-1">{earnedBadges.length}/3</div>
            <p className="font-semibold">Badges Earned</p>
          </motion.div>
        </div>

        <h2 className="text-2xl font-bold mb-6">Available Badges</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {badges.map((badge, i) => {
            const isEarned = earnedBadges.includes(badge.id);
            return (
              <motion.div key={badge.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                whileHover={{ scale: isEarned ? 1.05 : 1 }} className={`badge-card ${!isEarned && 'opacity-50'}`}>
                <div className="text-5xl mb-4">{badge.icon}</div>
                <h3 className="text-xl font-bold mb-2">{badge.name}</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">{badge.description}</p>
                {isEarned ? (
                  <div className="flex items-center gap-2 text-green-600 font-semibold">
                    <Trophy className="w-5 h-5" />Unlocked!
                  </div>
                ) : (
                  <div>
                    <div className="text-sm text-gray-500 mb-2">Progress: {citizen?.reportsCount || 0}/{badge.requirement}</div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <motion.div className={`h-full bg-gradient-to-r ${badge.color} rounded-full`}
                        initial={{ width: 0 }} animate={{ width: `${Math.min((citizen?.reportsCount || 0) / badge.requirement * 100, 100)}%` }} />
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
};

export default BadgesPage;
