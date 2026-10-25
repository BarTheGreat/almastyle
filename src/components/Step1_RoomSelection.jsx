// Step1_RoomSelection.jsx - Bentley University Miller Hall Flagship Showcase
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
          Flagship Campus Integration • Bentley University
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-100 tracking-tight">
          Nathan R. Miller Hall Room Planner
        </h1>
        <p className="text-sm text-slate-400 max-w-2xl mx-auto">
          Welcome Falcon! We've pre-loaded authentic architectural blueprints, 12' × 16' room dimensions, and university-issued furniture for Bentley Miller Hall.
        </p>
      </div>

      {/* Flagship Hero Card: Bentley Blue + Architectural Showcase */}
      <div className="bg-gradient-to-br from-white via-white to-[#FBE3D9] border border-[#EADFCF] rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#FDF1EC] rounded-full blur-3xl pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          {/* Left: Hall Photo & Architectural Profile (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="relative h-64 rounded-2xl overflow-hidden border border-[#EADFCF] shadow-xl group">
              <img
                src="https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?auto=format&fit=crop&w=800&q=80"
                alt="Bentley University Campus Residence"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
              
              <div className="absolute top-3 left-3 bg-[#002D62]/90 backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-extrabold text-white border border-blue-400/30 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-blue-300" />
                Bentley University • Upper Campus
              </div>

              <div className="absolute bottom-3 left-4 right-4">
                <span className="text-[10px] text-blue-300 font-bold uppercase tracking-wider">First-Year Traditional</span>
                <h3 className="text-xl font-extrabold text-slate-100">Nathan R. Miller Hall</h3>
                <p className="text-xs text-slate-300 mt-0.5">Waltham, MA • Paired with Slade Hall</p>
              </div>
            </div>

            {/* Quick Metrics Chips */}
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="bg-slate-950/60 p-3 rounded-2xl border border-[#EADFCF]">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Footprint</span>
                <p className="text-sm font-extrabold text-slate-100 mt-0.5">12' × 16'</p>
                <span className="text-[10px] text-blue-400 font-bold">192 sq ft</span>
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
            {/* Step 1.1: Room Number Selection with Live View Tags */}
            <div className="space-y-2.5">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
                <span>1. Select Room Number in Miller Hall</span>
                <span className="text-blue-400 text-xs font-semibold">Current: {roomNumber}</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {MILLER_ROOM_DETAILS.map(item => {
                  const isSelected = roomNumber.includes(item.room.split(' ')[1] || item.room);
                  return (
                    <button
                      key={item.room}
                      onClick={() => setRoomNumber(item.room)}
                      className={`p-3 rounded-2xl text-left border transition-all flex items-center justify-between ${
                        isSelected
                          ? 'bg-[#FBE3D9] border-[#E06B4A] text-slate-100 shadow-md shadow-[#E06B4A]/10 ring-1 ring-[#E06B4A]/40'
                          : 'bg-slate-900/60 border-[#EADFCF] text-slate-300 hover:border-[#DDD0BC] hover:bg-slate-900'
                      }`}
                    >
                      <div>
                        <div className="font-extrabold text-sm text-slate-100">{item.room}</div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] text-blue-300 bg-blue-500/10 px-1.5 py-0.5 rounded font-medium">
                            {item.tag}
                          </span>
                        </div>
                      </div>
                      {isSelected ? (
                        <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center text-white shrink-0">
                          <Check className="w-3.5 h-3.5" />
                        </div>
                      ) : (
                        <span className="text-[10px] text-slate-500">{item.floor}</span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Custom Room Number input */}
              <div className="pt-1 flex items-center gap-2">
                <span className="text-xs text-slate-400 font-semibold shrink-0">Other room #:</span>
                <input
                  type="text"
                  value={roomNumber}
                  onChange={(e) => setRoomNumber(e.target.value)}
                  placeholder="e.g. Miller 220"
                  className="bg-slate-900 border border-[#EADFCF] rounded-xl px-3 py-1.5 text-xs text-slate-100 font-semibold focus:outline-none focus:border-[#E06B4A]"
                />
              </div>
            </div>

            {/* Room Type Toggle */}
            <div className="space-y-2 pt-2 border-t border-[#EADFCF]">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                2. Room Layout Type
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setRoomTypeId('double')}
                  className={`p-3 rounded-2xl border text-left transition-all ${
                    roomTypeId === 'double'
                      ? 'bg-[#FBE3D9] border-[#E06B4A] text-slate-100'
                      : 'bg-slate-900/60 border-[#EADFCF] text-slate-400 hover:border-[#DDD0BC]'
                  }`}
                >
                  <span className="font-bold text-xs text-slate-100 block">Standard Double</span>
                  <span className="text-[11px] text-slate-400">12' × 16' • 2 Occupants (Most Popular)</span>
                </button>
                <button
                  onClick={() => setRoomTypeId('single')}
                  className={`p-3 rounded-2xl border text-left transition-all ${
                    roomTypeId === 'single'
                      ? 'bg-[#FBE3D9] border-[#E06B4A] text-slate-100'
                      : 'bg-slate-900/60 border-[#EADFCF] text-slate-400 hover:border-[#DDD0BC]'
                  }`}
                >
                  <span className="font-bold text-xs text-slate-100 block">Single Room</span>
                  <span className="text-[11px] text-slate-400">10' × 12' • 1 Occupant Private</span>
                </button>
              </div>
            </div>

            {/* Bentley Residence Regulations Stamp */}
            <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-xs space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-amber-300">
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                <span>Bentley Housing Office Regulations Verified</span>
              </div>
              <p className="text-[11px] text-amber-200/80 leading-relaxed">
                Microwaves must be ≤ 700W • Mini fridges ≤ 3.2 cu ft • 3M Command strips only • No open flames.
              </p>
            </div>

            {/* Next Button */}
            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setCurrentStep(2)}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold rounded-2xl shadow-xl shadow-blue-600/30 transition-all hover:scale-102"
              >
                <span>Confirm Miller Hall & Add Roommates</span>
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
            <h3 className="font-bold text-slate-100 text-base">Standard Furniture Provided by Bentley University</h3>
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
