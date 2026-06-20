import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Pencil, Trash2, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';
import Logo from '../components/common/Logo.jsx';
import Spinner from '../components/common/Spinner.jsx';
import useProfile from '../hooks/useProfile.js';

const AVATAR_SEEDS = ['nova', 'comet', 'ember', 'pixel', 'wren'];
const avatarUrl = (seed) => `https://api.dicebear.com/7.x/shapes/svg?seed=${seed}`;

// FlixFusion: this is the "Who's Watching?" screen, matching Netflix's
// own profile-selection UX — pick a profile to enter Browse, or manage
// (add/delete) profiles, capped at 5 per account (enforced server-side
// in Step 6, mirrored here for instant UI feedback).
const ProfileSelect = () => {
  const { profiles, status, selectProfile, addProfile, removeProfile } = useProfile();
  const [manageMode, setManageMode] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const navigate = useNavigate();

  const handleSelect = (profileId) => {
    if (manageMode) return;
    selectProfile(profileId);
    navigate('/browse');
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    try {
      const seed = AVATAR_SEEDS[profiles.length % AVATAR_SEEDS.length];
      await addProfile({ profileName: newName.trim(), avatar: avatarUrl(seed) });
      setNewName('');
      setCreating(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not create profile');
    }
  };

  const handleDelete = async (profileId) => {
    try {
      await removeProfile(profileId);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not delete profile');
    }
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-flix-bg px-6">
      <Logo className="h-10 mb-10" />
      <h1 className="text-3xl font-semibold mb-10">Who's watching?</h1>

      <div className="flex flex-wrap justify-center gap-6 mb-10 max-w-2xl">
        {profiles.map((profile) => (
          <div key={profile._id} className="flex flex-col items-center gap-2 group relative">
            <button
              onClick={() => handleSelect(profile._id)}
              className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-md overflow-hidden border-2 border-transparent group-hover:border-flix-text transition"
            >
              <img src={profile.avatar} alt={profile.profileName} className="w-full h-full object-cover bg-flix-surface" />
              {manageMode && (
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(profile._id);
                  }}
                  className="absolute inset-0 bg-black/60 flex items-center justify-center"
                >
                  <Trash2 size={24} />
                </span>
              )}
            </button>
            <span className="text-sm text-flix-muted">{profile.profileName}</span>
          </div>
        ))}

        {profiles.length < 5 && !creating && (
          <button
            onClick={() => setCreating(true)}
            className="flex flex-col items-center gap-2 justify-center w-24 h-24 sm:w-28 sm:h-28 rounded-md border-2 border-dashed border-flix-muted text-flix-muted hover:text-flix-text hover:border-flix-text transition"
          >
            <Plus size={28} />
          </button>
        )}

        {creating && (
          <form onSubmit={handleCreate} className="flex flex-col items-center gap-2">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-md bg-flix-surface flex items-center justify-center">
              <input
                autoFocus
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                maxLength={20}
                placeholder="Name"
                className="w-20 bg-transparent text-center text-sm outline-none border-b border-flix-muted focus:border-flix-text"
              />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="text-flix-primaryLight" aria-label="Save"><Check size={18} /></button>
              <button type="button" onClick={() => setCreating(false)} className="text-flix-muted" aria-label="Cancel"><X size={18} /></button>
            </div>
          </form>
        )}
      </div>

      <button
        onClick={() => setManageMode((m) => !m)}
        className="flex items-center gap-2 px-5 py-2 border border-flix-muted text-flix-muted hover:text-flix-text hover:border-flix-text rounded-md transition"
      >
        <Pencil size={16} /> {manageMode ? 'Done' : 'Manage Profiles'}
      </button>
    </div>
  );
};

export default ProfileSelect;
