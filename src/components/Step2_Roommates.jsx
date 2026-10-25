// Step2_Roommates.jsx - Roommate Setup & Collaboration
import React, { useState } from 'react';
import { useDorm } from '../context/DormContext';
import { 
  Users, 
  UserPlus, 
  Link2, 
  Check, 
  Copy, 
  ArrowRight, 
  Sparkles, 
  Bed, 
  Shield, 
  Trash2,
  Mail
} from 'lucide-react';

export default function Step2_Roommates() {
  const { 
    isAlone, 
    setIsAlone, 
    roommates, 
    setRoommates, 
    setCurrentStep 
  } = useDorm();

  const [copiedLink, setCopiedLink] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState('Tech & Entertainment');
  const [newBed, setNewBed] = useState('Bed B');

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(window.location.origin + '?invite=miller204-alex');
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleAddRoommate = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const newMember = {
      id: `user-${Date.now()}`,
      name: newName.trim(),
      email: newEmail.trim() || `${newName.toLowerCase().replace(/\s+/g, '')}@bentley.edu`,
      bed: newBed,
      role: newRole,
      avatar: '🎓',
      budget: 450,
      color: '#10B981'
    };

    setRoommates(prev => [...prev, newMember]);
    setNewName('');
    setNewEmail('');
    setShowAddModal(false);
  };

  const handleRemoveRoommate = (id) => {
    if (roommates.length <= 1) return;
    setRoommates(prev => prev.filter(r => r.id !== id));
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8 select-none">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold border border-indigo-500/20">
          <Sparkles className="w-3.5 h-3.5" />
          Step 2 • Roommates & Collaboration
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-100 tracking-tight">
          Who are you sharing your room with?
        </h1>
        <p className="text-sm text-slate-400 max-w-lg mx-auto">
          Add your roommates so you both vote on themes, coordinate shared appliances, and avoid buying double of anything!
        </p>
      </div>

      {/* Choice: Living Alone or Living with Roommates */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
        <button
          onClick={() => setIsAlone(false)}
          className={`p-4 rounded-2xl border text-left transition-all flex items-start gap-3.5 ${
            !isAlone
              ? 'bg-indigo-600/15 border-indigo-500 text-slate-100 shadow-lg shadow-indigo-600/10'
              : 'bg-slate-900/60 border-[#EADFCF] text-slate-400 hover:border-[#DDD0BC]'
          }`}
        >
          <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-slate-100">Living with Roommate(s)</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Collaborate on style, split shared items, and sync budgets.
            </p>
          </div>
        </button>

        <button
          onClick={() => setIsAlone(true)}
          className={`p-4 rounded-2xl border text-left transition-all flex items-start gap-3.5 ${
            isAlone
              ? 'bg-indigo-600/15 border-indigo-500 text-slate-100 shadow-lg shadow-indigo-600/10'
              : 'bg-slate-900/60 border-[#EADFCF] text-slate-400 hover:border-[#DDD0BC]'
          }`}
        >
          <div className="w-10 h-10 rounded-xl bg-slate-800 border border-[#EADFCF] flex items-center justify-center text-slate-400 shrink-0">
            <Bed className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-slate-100">Living Solo (Single Room)</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Plan your private space without roommates.
            </p>
          </div>
        </button>
      </div>

      {!isAlone && (
        <div className="bg-slate-900/70 border border-[#EADFCF] rounded-3xl p-6 backdrop-blur-xl shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EADFCF]">
            <div>
              <h3 className="font-bold text-slate-100 text-base">Project Collaborators</h3>
              <p className="text-xs text-slate-400">Everyone in this room can view 3D renders and edit the checklist.</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyLink}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-[#EADFCF] transition-colors shadow"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Link2 className="w-3.5 h-3.5 text-indigo-400" />}
                <span>{copiedLink ? 'Invite Copied!' : 'Copy Invite Link'}</span>
              </button>

              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md transition-colors"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Add Roommate</span>
              </button>
            </div>
          </div>

          {/* Roommates Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {roommates.map((member, idx) => (
              <div
                key={member.id}
                className="bg-slate-950/70 border border-[#EADFCF] rounded-2xl p-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center text-2xl border border-[#EADFCF] shadow">
                    {member.avatar}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-100">{member.name}</span>
                      {idx === 0 && (
                        <span className="text-[10px] bg-indigo-500/20 text-indigo-300 font-bold px-1.5 py-0.5 rounded border border-indigo-500/30">
                          You
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                      <Mail className="w-3 h-3 text-slate-500" />
                      {member.email}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-[11px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md font-medium border border-[#EADFCF]">
                        {member.bed}
                      </span>
                      <span className="text-[11px] text-indigo-400 font-medium">
                        {member.role}
                      </span>
                    </div>
                  </div>
                </div>

                {idx !== 0 && (
                  <button
                    onClick={() => handleRemoveRoommate(member.id)}
                    className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
                    title="Remove roommate"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between pt-4">
        <button
          onClick={() => setCurrentStep(1)}
          className="px-5 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-100 transition-colors"
        >
          Back to Room Specs
        </button>

        <button
          onClick={() => setCurrentStep(3)}
          className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold rounded-2xl shadow-lg shadow-indigo-600/30 transition-all hover:scale-102"
        >
          <span>Continue to Style Alignment</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Add Roommate Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-[#1F2244]/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleAddRoommate}
            className="bg-slate-900 border border-[#EADFCF] rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between pb-2 border-b border-[#EADFCF]">
              <h3 className="font-bold text-slate-100 text-base">Add Roommate</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-100 text-xs"
              >
                Cancel
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Roommate's Name</label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Jordan Miller"
                className="w-full bg-slate-950 border border-[#EADFCF] rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Bentley Email</label>
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="e.g. jmiller@bentley.edu"
                className="w-full bg-slate-950 border border-[#EADFCF] rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Bed Side</label>
                <select
                  value={newBed}
                  onChange={(e) => setNewBed(e.target.value)}
                  className="w-full bg-slate-950 border border-[#EADFCF] rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                >
                  <option value="Bed B">Bed B (East Wall)</option>
                  <option value="Bed A">Bed A (West Wall)</option>
                  <option value="Bed C">Bed C (Triple)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Co-Planning Role</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="w-full bg-slate-950 border border-[#EADFCF] rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                >
                  <option value="Tech & Appliances">Tech & Appliances</option>
                  <option value="Storage & Cleaning">Storage & Cleaning</option>
                  <option value="Decor & Vibe Lead">Decor & Vibe Lead</option>
                  <option value="Snack & Coffee Station">Snack & Coffee Station</option>
                </select>
              </div>
            </div>

            <div className="pt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow"
              >
                Add Roommate
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
