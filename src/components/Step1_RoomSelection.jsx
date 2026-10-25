// Step1_RoomSelection.jsx - Intake step 1: university, hall, room number
import { roomIllustration } from '../data/roomIllustration';
import React from 'react';
import { useDorm } from '../context/DormContext';
import { UNIVERSITIES, MILLER_SAMPLE_ROOMS } from '../data/dormData';
import { 
  Building2, 
  MapPin, 
  Check, 
  Info, 
  ArrowRight, 
  Sparkles, 
  Bed, 
  ShieldCheck,
  Maximize2,
  Calendar,
  Layers,
  Compass,
  CheckCircle2,
  Eye
} from 'lucide-react';

const MILLER_ROOM_DETAILS = [
  { room: 'Miller 204', tag: 'Corner Campus View', floor: '2nd Floor', sun: 'North / East Light' },
  { room: 'Miller 112', tag: 'Quiet Courtyard View', floor: '1st Floor', sun: 'North Light' },
  { room: 'Miller 308', tag: 'Top Floor Quiet Study', floor: '3rd Floor', sun: 'Upper Canopy View' },
  { room: 'Miller 215', tag: 'Near Upper Quad', floor: '2nd Floor', sun: 'Courtyard Light' },
  { room: 'Miller 301', tag: 'End of Hallway', floor: '3rd Floor', sun: 'East Light' }
];

export default function Step1_RoomSelection() {
  const {
    universityId,
    setUniversityId,
    hallId,
    setHallId,
    roomNumber,
    setRoomNumber,
    roomTypeId,
    setRoomTypeId,
    activeUniversity,
    activeHall,
    activeRoomType,
    setCurrentStep
  } = useDorm();

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8 select-none">
      {/* Hero Badge & Title */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-semibold border border-blue-500/20">
          <Sparkles className="w-3.5 h-3.5 text-blue-400" />
          Step 1 of 3 • Your Room
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-100 tracking-tight">
          Tell us about your room
        </h1>
        <p className="text-sm text-slate-400 max-w-2xl mx-auto">
          Three quick questions, then you'll be designing your room in 3D.
        </p>
      </div>

      {/* Flagship Hero Card: Bentley Blue + Architectural Showcase */}
      <div className="bg-gradient-to-br from-white via-white to-[#FBE3D9] border border-[#EADFCF] rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#FDF1EC] rounded-full blur-3xl pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative z-10">
          {/* Left: Hall Photo & Architectural Profile (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="relative h-64 rounded-2xl overflow-hidden border border-[#EADFCF] shadow-xl group">
              <img
                src={roomIllustration()}
                alt="Illustrated Miller Hall dorm room"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-white/90 via-transparent to-transparent" />
              
              <div className="absolute top-3 left-3 bg-[#002D62]/90 backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-extrabold text-white border border-blue-400/30 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-blue-300" />
                {activeUniversity.name}
              </div>

              <div className="absolute bottom-3 left-4 right-4">
                <span className="text-[10px] text-blue-300 font-bold uppercase tracking-wider">{activeHall?.hallType || 'Residence hall'}</span>
                <h3 className="text-xl font-extrabold text-slate-100">{activeHall?.name || 'Your residence hall'}</h3>
                <p className="text-xs text-slate-300 mt-0.5">{activeUniversity.location}{roomNumber ? ` • Room ${roomNumber.replace(/^\D+/, '')}` : ''}</p>
              </div>
            </div>

            {/* Quick Metrics Chips */}
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="bg-slate-950/60 p-3 rounded-2xl border border-[#EADFCF]">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Footprint</span>
                <p className="text-sm font-extrabold text-slate-100 mt-0.5">{roomTypeId === 'double' ? "12' × 16'" : "10' × 12'"}</p>
                <span className="text-[10px] text-blue-400 font-bold">{roomTypeId === 'double' ? '192' : '120'} sq ft</span>
              </div>
              <div className="bg-slate-950/60 p-3 rounded-2xl border border-[#EADFCF]">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Ceiling</span>
                <p className="text-sm font-extrabold text-slate-100 mt-0.5">8' 6"</p>
                <span className="text-[10px] text-emerald-400 font-bold">Loftable</span>
              </div>
              <div className="bg-slate-950/60 p-3 rounded-2xl border border-[#EADFCF]">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Mattress</span>
                <p className="text-sm font-extrabold text-slate-100 mt-0.5">Twin XL</p>
                <span className="text-[10px] text-slate-400 font-bold">38" × 80"</span>
              </div>
            </div>
          </div>

          {/* Right: Interactive Configuration Form (7 cols) */}
          <div className="lg:col-span-7 space-y-5 bg-slate-950/80 border border-[#EADFCF] rounded-3xl p-6 backdrop-blur-xl">
            {/* Step 1.1: University, hall and room number */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">1. Where are you living?</label>

              <div className="space-y-1">
                <span className="text-[11px] font-semibold text-slate-400">University</span>
                <select
                  value={universityId}
                  onChange={(e) => {
                    const uni = UNIVERSITIES.find(u => u.id === e.target.value);
                    setUniversityId(e.target.value);
                    setHallId(uni?.halls?.[0]?.id || '');
                    setRoomNumber('');
                  }}
                  className="w-full bg-white border border-[#EADFCF] rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-100 focus:outline-none focus:border-[#E06B4A]"
                >
                  {UNIVERSITIES.map(u => (
                    <option key={u.id} value={u.id}>{u.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-semibold text-slate-400">Residence hall</span>
                {activeUniversity.halls?.length ? (
                  <select
                    value={hallId}
                    onChange={(e) => { setHallId(e.target.value); setRoomNumber(''); }}
                    className="w-full bg-white border border-[#EADFCF] rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-100 focus:outline-none focus:border-[#E06B4A]"
                  >
                    {activeUniversity.halls.map(h => (
                      <option key={h.id} value={h.id}>{h.name}</option>
                    ))}
                  </select>
                ) : (
                  <div className="w-full bg-[#FBF6EE] border border-dashed border-[#DDD0BC] rounded-xl px-3 py-2.5 text-xs text-slate-400">
                    {activeUniversity.shortName} halls aren't mapped yet — we'll start you with a standard 10' × 12' single you can adjust.
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-semibold text-slate-400">Room number</span>
                <input
                  type="text"
                  value={roomNumber}
                  onChange={(e) => setRoomNumber(e.target.value)}
                  placeholder={hallId === 'miller' ? 'e.g. Miller 204' : 'e.g. 204'}
                  className="w-full bg-white border border-[#EADFCF] rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#E06B4A]"
                />
              </div>
            </div>

            {/* Room Type Toggle */}
            <div className="space-y-2 pt-2 border-t border-[#EADFCF]">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                2. Room type
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setRoomTypeId('single')}
                  className={`p-3 rounded-2xl border text-left transition-all ${
                    roomTypeId === 'single'
                      ? 'bg-[#FBE3D9] border-[#E06B4A] text-slate-100'
                      : 'bg-slate-900/60 border-[#EADFCF] text-slate-400 hover:border-[#DDD0BC]'
                  }`}
                >
                  <span className="font-bold text-xs text-slate-100 block">Single Room · just you</span>
                  <span className="text-[11px] text-slate-400">10' × 12' • 120 sq ft</span>
                </button>
                <button
                  onClick={() => setRoomTypeId('double')}
                  className={`p-3 rounded-2xl border text-left transition-all ${
                    roomTypeId === 'double'
                      ? 'bg-[#FBE3D9] border-[#E06B4A] text-slate-100'
                      : 'bg-slate-900/60 border-[#EADFCF] text-slate-400 hover:border-[#DDD0BC]'
                  }`}
                >
                  <span className="font-bold text-xs text-slate-100 flex items-center gap-1.5">
                    Double with a roommate
                    <span className="text-[9px] font-bold uppercase tracking-wide bg-[#FDF1D6] text-[#9A6A0C] px-1.5 py-0.5 rounded-full">Preview</span>
                  </span>
                  <span className="text-[11px] text-slate-400">12' × 16' • 192 sq ft</span>
                </button>
              </div>

              {/* Roommate invite (preview only: the studio still plans the single room) */}
              {roomTypeId === 'double' && (
                <div className="p-3 rounded-2xl border border-[#EADFCF] bg-white space-y-2">
                  <div className="text-xs font-bold text-slate-100">Invite your roommate</div>
                  <p className="text-[11px] text-slate-400">
                    Plan the room together: vote on a style, split the buy list and see who's bringing what.
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="email"
                      placeholder="roommate@school.edu"
                      className="flex-1 min-w-0 bg-white border border-[#EADFCF] rounded-xl px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#E06B4A]"
                    />
                    <button
                      type="button"
                      className="px-3 py-2 rounded-xl bg-[#1F2244] text-white text-xs font-bold whitespace-nowrap"
                    >
                      Send invite
                    </button>
                  </div>
                  <p className="text-[10px] text-[#9A6A0C] font-semibold">Shared planning is in preview. For now you'll design the room solo.</p>
                </div>
              )}
            </div>

            {/* Bentley Residence Regulations Stamp */}
            <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-xs space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-amber-300">
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                <span>{activeUniversity.shortName} housing rules we'll check for you</span>
              </div>
              <p className="text-[11px] text-amber-200/80 leading-relaxed">
                Microwaves must be ≤ 700W • Mini fridges ≤ 3.2 cu ft • 3M Command strips only • No open flames.
              </p>
            </div>

            {/* Next Button */}
            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setCurrentStep(3)}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold rounded-2xl shadow-xl shadow-blue-600/30 transition-all hover:scale-102"
              >
                <span>Confirm My Room & Pick a Style</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* University-Provided Standard Furniture Breakdown */}
      <div className="bg-slate-900/70 border border-[#EADFCF] rounded-3xl p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#EADFCF]">
          <div className="flex items-center gap-2">
            <Bed className="w-5 h-5 text-blue-400" />
            <h3 className="font-bold text-slate-100 text-base">Furniture Your School Provides</h3>
          </div>
          <span className="text-xs text-slate-400">Ready in room on Move-In Day</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-slate-950 p-4 rounded-2xl border border-[#EADFCF] space-y-1">
            <span className="text-blue-400 font-extrabold text-xs">2× Beds</span>
            <h4 className="text-sm font-bold text-slate-100">Twin XL Bed Frames</h4>
            <p className="text-xs text-slate-400">38" × 80" mattress with up to 34" adjustable under-bed storage height.</p>
          </div>

          <div className="bg-slate-950 p-4 rounded-2xl border border-[#EADFCF] space-y-1">
            <span className="text-blue-400 font-extrabold text-xs">2× Desks & Chairs</span>
            <h4 className="text-sm font-bold text-slate-100">Solid Oak Study Desks</h4>
            <p className="text-xs text-slate-400">42" × 24" × 30" with wire routing and ergonomic desk chairs.</p>
          </div>

          <div className="bg-slate-950 p-4 rounded-2xl border border-[#EADFCF] space-y-1">
            <span className="text-blue-400 font-extrabold text-xs">2× Dressers</span>
            <h4 className="text-sm font-bold text-slate-100">3-Drawer Stackables</h4>
            <p className="text-xs text-slate-400">30" × 20" × 30". Can be stacked or slid underneath the lofted beds.</p>
          </div>

          <div className="bg-slate-950 p-4 rounded-2xl border border-[#EADFCF] space-y-1">
            <span className="text-blue-400 font-extrabold text-xs">2× Built-In Closets</span>
            <h4 className="text-sm font-bold text-slate-100">East Wall Wardrobes</h4>
            <p className="text-xs text-slate-400">36" × 24" × 72" with upper storage shelf and hanger rod.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
