import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  ArrowRight,
  CheckCircle2,
  Users,
  Kanban,
  Clock,
  Sparkles,
  Shield,
  FileCode,
  TrendingUp,
  AlertCircle,
  FolderGit2,
  Star,
  ChevronRight,
  ExternalLink,
  Laptop,
  Check,
  Calendar,
  Award
} from 'lucide-react';

export default function LandingPage() {
  const [activePreviewTab, setActivePreviewTab] = useState('kanban');

  return (
    <div className="pt-24 pb-16 overflow-hidden">
      {/* Background ambient lighting */}
      <div className="relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -z-10 w-full max-w-7xl h-[600px] bg-gradient-to-b from-indigo-100/50 via-blue-50/30 to-transparent blur-3xl pointer-events-none" />
      </div>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 text-center">
        {/* Pill Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-200/80 text-indigo-700 text-xs font-semibold mb-6 shadow-xs animate-fade-in">
          <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
          <span>Tailored for College Engineering, CS & Capstone Teams</span>
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15] max-w-4xl mx-auto">
          Where Student Projects Turn Into{' '}
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-700">
            Coordinated Success.
          </span>
        </h1>

        {/* Subtitle */}
        <p className="mt-6 text-base sm:text-lg lg:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Ditch cluttered messaging groups and lost cloud files. TeamForge gives student
          teams a single, modern workspace to manage deliverables, coordinate roles, track
          milestones, and submit projects with pride.
        </p>

        {/* Hero CTA Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/register"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-base font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/25 hover:shadow-lg hover:shadow-indigo-600/35 transition-all hover:translate-y-[-1px] active:translate-y-[0px]"
          >
            <span>Start Collaborating Free</span>
            <ArrowRight className="w-5 h-5" />
          </Link>

          <a
            href="#preview"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-base font-semibold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 shadow-xs hover:shadow-sm transition-all"
          >
            <span>Interactive Platform Tour</span>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </a>
        </div>

        {/* Trust & Highlights metrics */}
        <div className="mt-14 pt-8 border-t border-slate-200/80 max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="text-center">
            <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">100%</p>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mt-1">
              Student Focused
            </p>
          </div>
          <div className="text-center">
            <p className="text-2xl sm:text-3xl font-extrabold text-indigo-600">4-Stage</p>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mt-1">
              Agile Kanban
            </p>
          </div>
          <div className="text-center">
            <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">Zero</p>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mt-1">
              Missed Deadlines
            </p>
          </div>
          <div className="text-center">
            <p className="text-2xl sm:text-3xl font-extrabold text-indigo-600">MERN</p>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mt-1">
              Robust Architecture
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Platform Tour / Live Preview Section */}
      <section id="preview" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 scroll-mt-24">
        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/60 border border-slate-200/90 overflow-hidden">
          {/* Mock Browser/Window Header */}
          <div className="bg-slate-900 px-4 py-3.5 flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-rose-500 inline-block"></span>
              <span className="w-3 h-3 rounded-full bg-amber-500 inline-block"></span>
              <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block"></span>
              <span className="ml-3 text-xs font-mono text-slate-400 hidden sm:inline-block">
                teamforge.campus/projects/autonomous-rover
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-400 bg-slate-800 px-3 py-1 rounded-md">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              <span>Live Workspace Demo</span>
            </div>
          </div>

          {/* Project Header Inside Mockup */}
          <div className="p-6 bg-slate-50 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-indigo-100 text-indigo-800">
                  Capstone Project
                </span>
                <span className="text-xs text-slate-500 font-medium">Branch: CSE • Year: 2026</span>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mt-1">
                Autonomous Campus Delivery Rover
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                ROS 2, YOLOv8 Obstacle Avoidance & GPS Pathfinding System
              </p>
            </div>

            {/* Team Members & Progress */}
            <div className="flex items-center gap-5">
              <div className="flex -space-x-2">
                <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-bold ring-2 ring-white" title="Priya (Lead)">
                  P
                </div>
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold ring-2 ring-white" title="Arjun (ML)">
                  A
                </div>
                <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs font-bold ring-2 ring-white" title="Rohan (Hardware)">
                  R
                </div>
                <div className="w-8 h-8 rounded-full bg-amber-600 text-white flex items-center justify-center text-xs font-bold ring-2 ring-white" title="Ananya (Docs)">
                  A
                </div>
              </div>

              <div className="text-right">
                <div className="text-xs font-semibold text-slate-700">Project Progress</div>
                <div className="flex items-center gap-2 mt-1">
                  <div className="w-28 h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div className="bg-indigo-600 h-full rounded-full w-[72%]"></div>
                  </div>
                  <span className="text-xs font-bold text-indigo-600">72%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Navigation Tabs */}
          <div className="px-6 border-b border-slate-200 flex items-center gap-6 text-sm font-medium">
            <button
              onClick={() => setActivePreviewTab('kanban')}
              className={`py-3.5 border-b-2 flex items-center gap-2 transition-colors cursor-pointer ${
                activePreviewTab === 'kanban'
                  ? 'border-indigo-600 text-indigo-600 font-semibold'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Kanban className="w-4 h-4" />
              <span>Kanban Board</span>
            </button>
            <button
              onClick={() => setActivePreviewTab('deadlines')}
              className={`py-3.5 border-b-2 flex items-center gap-2 transition-colors cursor-pointer ${
                activePreviewTab === 'deadlines'
                  ? 'border-indigo-600 text-indigo-600 font-semibold'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>Milestones & Deadlines</span>
            </button>
            <button
              onClick={() => setActivePreviewTab('team')}
              className={`py-3.5 border-b-2 flex items-center gap-2 transition-colors cursor-pointer ${
                activePreviewTab === 'team'
                  ? 'border-indigo-600 text-indigo-600 font-semibold'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Team Directory</span>
            </button>
          </div>

          {/* Interactive Tab Body */}
          <div className="p-6 bg-slate-50/50">
            {activePreviewTab === 'kanban' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* To Do */}
                <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
                  <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-slate-100">
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      To Do (2)
                    </span>
                    <span className="w-2 h-2 rounded-full bg-slate-400"></span>
                  </div>
                  <div className="space-y-2.5">
                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 hover:border-indigo-200 transition-colors">
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                        Medium Priority
                      </span>
                      <h4 className="text-xs font-semibold text-slate-800 mt-1.5">
                        LiDAR Sensor Calibration
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-1">Due in 5 days • Rohan</p>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 hover:border-indigo-200 transition-colors">
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-200 text-slate-700">
                        Low Priority
                      </span>
                      <h4 className="text-xs font-semibold text-slate-800 mt-1.5">
                        Prepare Slides for Mid-term
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-1">Due in 8 days • Ananya</p>
                    </div>
                  </div>
                </div>

                {/* In Progress */}
                <div className="bg-white p-3.5 rounded-xl border border-indigo-200 shadow-2xs">
                  <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-slate-100">
                    <span className="text-xs font-bold text-indigo-700 uppercase tracking-wider">
                      In Progress (2)
                    </span>
                    <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                  </div>
                  <div className="space-y-2.5">
                    <div className="p-3 bg-indigo-50/40 rounded-lg border border-indigo-100 hover:border-indigo-300 transition-colors">
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-100 text-rose-800">
                        High Priority
                      </span>
                      <h4 className="text-xs font-semibold text-slate-800 mt-1.5">
                        Integrate YOLOv8 Model on Jetson
                      </h4>
                      <p className="text-[11px] text-indigo-600 mt-1">Due tomorrow • Arjun</p>
                    </div>
                    <div className="p-3 bg-indigo-50/40 rounded-lg border border-indigo-100 hover:border-indigo-300 transition-colors">
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                        Medium Priority
                      </span>
                      <h4 className="text-xs font-semibold text-slate-800 mt-1.5">
                        Motor Controller PID Tuning
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-1">Due in 3 days • Priya</p>
                    </div>
                  </div>
                </div>

                {/* Review */}
                <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
                  <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-slate-100">
                    <span className="text-xs font-bold text-amber-700 uppercase tracking-wider">
                      Under Review (1)
                    </span>
                    <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                  </div>
                  <div className="space-y-2.5">
                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 hover:border-amber-200 transition-colors">
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-800">
                        Review Needed
                      </span>
                      <h4 className="text-xs font-semibold text-slate-800 mt-1.5">
                        Software Architecture Chapter (SRS)
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-1">Assigned to Lead: Priya</p>
                    </div>
                  </div>
                </div>

                {/* Completed */}
                <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
                  <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-slate-100">
                    <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
                      Completed (3)
                    </span>
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  </div>
                  <div className="space-y-2.5">
                    <div className="p-3 bg-emerald-50/30 rounded-lg border border-emerald-100">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 flex items-center gap-1">
                          <Check className="w-3 h-3" /> Done
                        </span>
                      </div>
                      <h4 className="text-xs font-semibold text-slate-800 line-through mt-1.5">
                        Project Synopsis Approval
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-1">Verified by Faculty Mentor</p>
                    </div>
                    <div className="p-3 bg-emerald-50/30 rounded-lg border border-emerald-100">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 flex items-center gap-1">
                          <Check className="w-3 h-3" /> Done
                        </span>
                      </div>
                      <h4 className="text-xs font-semibold text-slate-800 line-through mt-1.5">
                        Hardware Bill of Materials
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-1">Budget Approved</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activePreviewTab === 'deadlines' && (
              <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-900">Upcoming Academic Milestones</h4>
                  <span className="text-xs font-medium text-slate-500">Automated Reminders Active</span>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3.5 rounded-lg bg-rose-50/60 border border-rose-200">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-rose-100 rounded-lg text-rose-600">
                        <AlertCircle className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900">Final SRS & Diagram Submission</p>
                        <p className="text-[11px] text-slate-500">Department Evaluation Committee</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-extrabold text-rose-700 bg-rose-100 px-2.5 py-1 rounded-full">
                        2 Days Left
                      </span>
                      <p className="text-[11px] text-slate-500 mt-1">Nov 12, 2026</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded-lg bg-indigo-50/60 border border-indigo-200">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
                        <Calendar className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900">Mid-Term Prototype Demonstration</p>
                        <p className="text-[11px] text-slate-500">Robotics Lab Review</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-extrabold text-indigo-700 bg-indigo-100 px-2.5 py-1 rounded-full">
                        8 Days Left
                      </span>
                      <p className="text-[11px] text-slate-500 mt-1">Nov 18, 2026</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activePreviewTab === 'team' && (
              <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-900">Team Roster (4 Members)</h4>
                  <span className="text-xs font-medium text-indigo-600 font-semibold">+ Invite Member</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg border border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-xs">
                        P
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900">Priya Sharma</p>
                        <p className="text-[11px] text-slate-500">priya@college.edu</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                      Project Lead
                    </span>
                  </div>

                  <div className="p-3 rounded-lg border border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-xs">
                        A
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900">Arjun Verma</p>
                        <p className="text-[11px] text-slate-500">arjun@college.edu</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                      ML Engineer
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* The Problem vs TeamForge Solution */}
      <section id="solutions" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-slate-200/80">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
            Real College Problem Solving
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-3">
            Why Generic Chat Apps Fail College Teams
          </h2>
          <p className="text-slate-600 mt-4 text-base sm:text-lg">
            Every semester, student groups face identical pitfalls: lost links, unequal work
            distribution, and missed submission deadlines. TeamForge was crafted specifically to end
            this cycle.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* Problem Card */}
          <div className="bg-rose-50/50 rounded-2xl p-8 border border-rose-200/80">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-bold mb-6">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>The Chaos of Group Chats</span>
            </div>
            <ul className="space-y-4 text-sm text-slate-700">
              <li className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-full bg-rose-200 text-rose-700 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">✕</span>
                <span><strong>Ghosting Teammates:</strong> Zero clarity on who is accountable for specific modules.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-full bg-rose-200 text-rose-700 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">✕</span>
                <span><strong>Lost Project Assets:</strong> Critical links, diagrams, and code snippets buried under thousands of messages.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-full bg-rose-200 text-rose-700 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">✕</span>
                <span><strong>Panic at 11:59 PM:</strong> Late night scrambles trying to merge code and write reports before the deadline.</span>
              </li>
            </ul>
          </div>

          {/* Solution Card */}
          <div className="bg-indigo-50/40 rounded-2xl p-8 border border-indigo-200/80">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 text-xs font-bold mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              <span>The TeamForge Advantage</span>
            </div>
            <ul className="space-y-4 text-sm text-slate-700">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                <span><strong>Explicit Role Ownership:</strong> Each task has an assigned owner, priority level, and deadline.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                <span><strong>Visual Kanban Board:</strong> Immediate bird's-eye view of project sprint status and blockers.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                <span><strong>Milestone Countdown Radar:</strong> Proactive deadline tracking so your team submits calmly ahead of schedule.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Main Features Grid */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-slate-200/80">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
            Complete Feature Suite
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-3">
            Engineered for Modern Academic Projects
          </h2>
          <p className="text-slate-600 mt-4 text-base sm:text-lg">
            Everything your team needs to collaborate smoothly from day one to final evaluation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Feature 1 */}
          <div className="bg-white p-7 rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md hover:border-indigo-200 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-5 group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white transition-all">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Project Workspace</h3>
            <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
              Create and manage academic projects with titles, branch information, tech stacks,
              advisors, and strict deadlines.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="bg-white p-7 rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md hover:border-indigo-200 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-5 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Team Collaboration & Roles</h3>
            <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
              Form teams, send invites, and assign tailored student roles (Team Lead, Full-Stack Dev,
              Research Specialist, UI/UX Designer).
            </p>
          </div>

          {/* Feature 3 */}
          <div className="bg-white p-7 rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md hover:border-indigo-200 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-5 group-hover:scale-110 group-hover:bg-emerald-600 group-hover:text-white transition-all">
              <Kanban className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Agile Kanban Board</h3>
            <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
              Organize project deliverables across 4 transparent stages: To Do, In Progress, Under
              Review, and Completed.
            </p>
          </div>

          {/* Feature 4 */}
          <div className="bg-white p-7 rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md hover:border-indigo-200 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-5 group-hover:scale-110 group-hover:bg-amber-600 group-hover:text-white transition-all">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Deadline & Milestone Radar</h3>
            <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
              Never get surprised by an upcoming viva, lab review, or report submission. Set alerts
              and prioritize critical tasks.
            </p>
          </div>

          {/* Feature 5 */}
          <div className="bg-white p-7 rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md hover:border-indigo-200 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-5 group-hover:scale-110 group-hover:bg-purple-600 group-hover:text-white transition-all">
              <Shield className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Secure JWT Authentication</h3>
            <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
              College email verification, bcrypt-hashed passwords, and secure tokens keep each team's
              proprietary code and reports safe.
            </p>
          </div>

          {/* Feature 6 */}
          <div className="bg-white p-7 rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md hover:border-indigo-200 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mb-5 group-hover:scale-110 group-hover:bg-rose-600 group-hover:text-white transition-all">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Contribution Analytics</h3>
            <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
              Provide tangible proof of individual student participation with transparent activity
              logs and task metrics for faculty grading.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-slate-200/80">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
            Simple 4-Step Process
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-3">
            How TeamForge Powers Your Project
          </h2>
          <p className="text-slate-600 mt-4 text-base sm:text-lg">
            From project kickoff to final faculty presentation in 4 straightforward steps.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
          <div className="p-6 rounded-xl bg-white border border-slate-200 relative">
            <div className="w-10 h-10 rounded-full bg-indigo-600 text-white font-extrabold flex items-center justify-center text-sm mb-4">
              1
            </div>
            <h4 className="text-base font-bold text-slate-900">Register & Create Project</h4>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Set up your profile with your academic year and branch, then establish your project
              scope and final delivery date.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-white border border-slate-200 relative">
            <div className="w-10 h-10 rounded-full bg-indigo-600 text-white font-extrabold flex items-center justify-center text-sm mb-4">
              2
            </div>
            <h4 className="text-base font-bold text-slate-900">Assemble Your Team</h4>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Invite your teammates via their college email addresses and assign designated roles to
              prevent duplicate effort.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-white border border-slate-200 relative">
            <div className="w-10 h-10 rounded-full bg-indigo-600 text-white font-extrabold flex items-center justify-center text-sm mb-4">
              3
            </div>
            <h4 className="text-base font-bold text-slate-900">Execute on Kanban</h4>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Break down the syllabus or project rubric into manageable tasks with priorities and
              deadlines. Move cards as work advances.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-white border border-slate-200 relative">
            <div className="w-10 h-10 rounded-full bg-indigo-600 text-white font-extrabold flex items-center justify-center text-sm mb-4">
              4
            </div>
            <h4 className="text-base font-bold text-slate-900">Deliver with Excellence</h4>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Export summary metrics for your faculty guides and present your completed system on
              time, without last-minute panic.
            </p>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-slate-200/80">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
            Student Testimonials
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-3">
            Trusted by Top Student Teams
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center gap-1 text-amber-400 mb-4">
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
            </div>
            <p className="text-sm text-slate-700 italic leading-relaxed">
              "TeamForge transformed our final year capstone. In past semesters, we always had one
              person doing 80% of the work. With the Kanban and role tracking, everyone stayed
              accountable."
            </p>
            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-xs">
                S
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">Sneha Kulkarni</p>
                <p className="text-[11px] text-slate-500">Computer Engineering • 4th Year</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center gap-1 text-amber-400 mb-4">
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
            </div>
            <p className="text-sm text-slate-700 italic leading-relaxed">
              "We used TeamForge during a 36-hour national hackathon. Splitting API endpoints, UI
              screens, and pitch slides into clear sprints allowed us to bag 1st runner up."
            </p>
            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-xs">
                R
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">Rahul Nair</p>
                <p className="text-[11px] text-slate-500">Information Technology • 3rd Year</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center gap-1 text-amber-400 mb-4">
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
            </div>
            <p className="text-sm text-slate-700 italic leading-relaxed">
              "The faculty advisor loved our milestone breakdown. We could show exactly which tasks
              were finished each week. It made the final project evaluation smooth and painless."
            </p>
            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-xs">
                M
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">Meera Iyer</p>
                <p className="text-[11px] text-slate-500">AI & Data Science • 4th Year</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-gradient-to-r from-indigo-700 via-indigo-600 to-blue-600 rounded-3xl p-10 sm:p-14 text-center text-white shadow-xl shadow-indigo-600/20 relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-white/10 blur-2xl pointer-events-none" />
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Ready to Supercharge Your Next Academic Project?
          </h2>
          <p className="mt-4 text-indigo-100 max-w-xl mx-auto text-base sm:text-lg">
            Create your account today, invite your teammates, and experience effortless project
            management tailored for students.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl text-base font-bold text-indigo-900 bg-white hover:bg-slate-100 shadow-md transition-all hover:scale-105 active:scale-100"
            >
              <span>Get Started Free</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3.5 rounded-xl text-base font-semibold text-white border border-white/30 hover:bg-white/10 transition-colors"
            >
              <span>Log In to Existing Team</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
