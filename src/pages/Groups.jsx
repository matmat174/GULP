import React, { useState, useEffect } from 'react';
import { Plus, Share2, Copy, Trash2, Trophy } from 'lucide-react';
import { useUser } from '../contexts/UserContext';
import {
  createGroup,
  getUserGroups,
  deleteGroup,
  subscribeToGroup,
  subscribeToUserGroups
} from '../services/groupService';
import { subscribeToGroupLeaderboard } from '../services/performanceService';

export default function Groups() {
  const { user, loading: userLoading } = useUser();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [copiedCode, setCopiedCode] = useState(null);
  const [error, setError] = useState('');

  // Subscribe to user's groups
  useEffect(() => {
    if (!user) return;

    setLoading(true);
    const unsubscribe = subscribeToUserGroups(user.id, (updatedGroups) => {
      setGroups(updatedGroups);
      setLoading(false);
      if (updatedGroups.length > 0 && !selectedGroup) {
        setSelectedGroup(updatedGroups[0]);
      }
    });

    return () => unsubscribe();
  }, [user]);

  // Subscribe to leaderboard for selected group
  useEffect(() => {
    if (!selectedGroup) return;

    const unsubscribe = subscribeToGroupLeaderboard(selectedGroup.id, (updatedLeaderboard) => {
      setLeaderboard(updatedLeaderboard);
    });

    return () => unsubscribe();
  }, [selectedGroup]);

  const createNewGroup = async () => {
    if (!newGroupName.trim() || !user) return;

    try {
      setError('');
      setLoading(true);
      const newGroup = await createGroup({ name: newGroupName }, user.id);
      setNewGroupName('');
      setIsCreating(false);
      // Groups will update via subscription
    } catch (err) {
      console.error('Error creating group:', err);
      setError('Erreur lors de la création du groupe');
    } finally {
      setLoading(false);
    }
  };

  const deleteCurrentGroup = async () => {
    if (!selectedGroup) return;

    try {
      if (window.confirm(`Supprimer le groupe "${selectedGroup.name}" ?`)) {
        await deleteGroup(selectedGroup.id);
        setSelectedGroup(null);
        // Groups will update via subscription
      }
    } catch (err) {
      console.error('Error deleting group:', err);
      setError('Erreur lors de la suppression du groupe');
    }
  };

  const shareGroup = async (group) => {
    const inviteLink = `https://gulp-app.vercel.app/join?group=${group.id}`;
    const shareText = `Rejoins mon clan GULP ! 🍻\nGroupe: ${group.name}\nCode: ${group.joinCode}\n${inviteLink}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Rejoins le clan ${group.name} sur GULP!`,
          text: shareText,
          url: inviteLink
        });
      } catch (err) {
        if (err.name !== 'AbortError') {
          // Fallback: Copy to clipboard
          copyToClipboard(inviteLink, group.id);
        }
      }
    } else {
      // Fallback: Copy to clipboard
      copyToClipboard(inviteLink, group.id);
    }
  };

  const copyToClipboard = (text, groupId) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopiedCode(groupId);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  if (userLoading) {
    return (
      <div className="h-full flex items-center justify-center bg-black text-zinc-400">
        <p>Initialisation...</p>
      </div>
    );
  }

  // View: Selected Group Details
  if (selectedGroup) {
    return (
      <div className="h-full flex flex-col bg-black">
        {/* Header */}
        <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-[#CEFF00]">{selectedGroup.name}</h2>
            <p className="text-sm text-zinc-400">Code: {selectedGroup.joinCode}</p>
          </div>
          <button
            onClick={() => setSelectedGroup(null)}
            className="px-4 py-2 bg-zinc-800 text-white rounded-lg hover:bg-zinc-700 transition"
          >
            Retour
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {error && (
            <div className="bg-red-900 bg-opacity-50 border border-red-600 rounded-lg px-4 py-3 text-red-200 text-sm">
              {error}
            </div>
          )}

          {/* Invitation Section */}
          <div className="bg-zinc-900 border-2 border-[#CEFF00] rounded-2xl p-4">
            <h3 className="text-lg font-bold text-[#CEFF00] mb-4">Inviter des amis</h3>
            <div className="space-y-3">
              <button
                onClick={() => shareGroup(selectedGroup)}
                className="w-full bg-[#CEFF00] text-black font-bold py-3 rounded-lg hover:bg-[#BFEB00] transition flex items-center justify-center gap-2"
              >
                <Share2 size={20} />
                Partager le groupe
              </button>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={selectedGroup.joinCode}
                  readOnly
                  className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 text-white"
                />
                <button
                  onClick={() => copyToClipboard(selectedGroup.joinCode, selectedGroup.id)}
                  className="px-4 py-2 bg-zinc-700 hover:bg-zinc-600 rounded-lg transition flex items-center gap-2"
                  title="Copier le code"
                >
                  <Copy size={18} />
                  {copiedCode === selectedGroup.id ? '✓' : 'Code'}
                </button>
              </div>
              <p className="text-xs text-zinc-400">
                Lien d'invitation: https://gulp-app.vercel.app/join?group={selectedGroup.id}
              </p>
            </div>
          </div>

          {/* Weekly Leaderboard */}
          <div className="bg-zinc-900 border-2 border-zinc-800 rounded-2xl p-4">
            <h3 className="text-lg font-bold text-[#CEFF00] mb-4 flex items-center gap-2">
              <Trophy size={20} />
              Classement Hebdomadaire
            </h3>
            {leaderboard.length === 0 ? (
              <p className="text-zinc-400 text-center py-6">
                Aucune performance enregistrée cette semaine
              </p>
            ) : (
              <div className="space-y-2">
                {leaderboard.map((user, index) => (
                  <div
                    key={user.userId}
                    className={`flex items-center justify-between p-3 rounded-lg ${
                      index === 0
                        ? 'bg-[#CEFF00] bg-opacity-20 border border-[#CEFF00]'
                        : 'bg-zinc-800'
                    }`}
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <span className="text-lg font-bold text-[#CEFF00] w-8">{index + 1}</span>
                      <div>
                        <p className="font-bold text-white">{user.userName}</p>
                        <p className="text-xs text-zinc-400">
                          {user.totalPerformances} perfs
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-[#CEFF00] text-lg">
                        {user.bestTime.toFixed(2)}s
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Members */}
          <div className="bg-zinc-900 border-2 border-zinc-800 rounded-2xl p-4">
            <h3 className="text-lg font-bold text-[#CEFF00] mb-4">
              Membres ({selectedGroup.members?.length || 0})
            </h3>
            <div className="space-y-2">
              {selectedGroup.members?.map((member) => (
                <div key={member.id} className="flex items-center justify-between p-3 bg-zinc-800 rounded-lg">
                  <p className="text-white">
                    {member.name}
                    {member.isCreator && <span className="ml-2 text-xs text-[#CEFF00]">(Chef)</span>}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Delete Group Button */}
        <div className="p-4 border-t border-zinc-800">
          <button
            onClick={deleteCurrentGroup}
            className="w-full bg-red-900 text-red-200 font-bold py-2 rounded-lg hover:bg-red-800 transition flex items-center justify-center gap-2"
          >
            <Trash2 size={18} />
            Supprimer le groupe
          </button>
        </div>
      </div>
    );
  }

  // View: Groups List
  return (
    <div className="h-full flex flex-col bg-black">
      {/* Header */}
      <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-[#CEFF00]">Mes Clans</h2>
        <button
          onClick={() => setIsCreating(true)}
          className="p-2 bg-[#CEFF00] text-black rounded-lg hover:bg-[#BFEB00] transition"
          title="Créer un clan"
        >
          <Plus size={20} />
        </button>
      </div>

      {/* Create Group Form */}
      {isCreating && (
        <div className="p-4 border-b border-zinc-800 bg-zinc-900">
          <div className="flex gap-3">
            <input
              type="text"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              placeholder="Nom du clan..."
              className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-[#CEFF00]"
              onKeyPress={(e) => e.key === 'Enter' && createNewGroup()}
            />
            <button
              onClick={createNewGroup}
              disabled={!newGroupName.trim() || loading}
              className="px-4 py-2 bg-[#CEFF00] text-black font-bold rounded-lg hover:bg-[#BFEB00] transition disabled:opacity-50"
            >
              Créer
            </button>
            <button
              onClick={() => {
                setIsCreating(false);
                setNewGroupName('');
              }}
              className="px-4 py-2 bg-zinc-700 text-white rounded-lg hover:bg-zinc-600 transition"
            >
              Annuler
            </button>
          </div>
        </div>
      )}

      {/* Groups List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {loading ? (
          <div className="flex items-center justify-center h-full text-zinc-400">
            <p>Chargement des groupes...</p>
          </div>
        ) : groups.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-zinc-400">
            <p className="text-lg">Aucun clan yet</p>
            <p className="text-sm">Crée ton premier clan pour partager avec tes amis</p>
          </div>
        ) : (
          groups.map((group) => (
            <button
              key={group.id}
              onClick={() => setSelectedGroup(group)}
              className="w-full bg-zinc-900 border-2 border-zinc-800 rounded-2xl p-4 hover:border-[#CEFF00] transition text-left"
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="text-lg font-bold text-white">{group.name}</h3>
                  <p className="text-sm text-zinc-400">Code: {group.joinCode}</p>
                </div>
                <span className="bg-[#CEFF00] text-black text-xs font-bold px-2 py-1 rounded">
                  {group.members?.length || 0} membres
                </span>
              </div>
              <p className="text-xs text-zinc-500">
                Créé le {new Date(group.createdAt?.toDate?.()).toLocaleDateString('fr-FR') || 'N/A'}
              </p>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
