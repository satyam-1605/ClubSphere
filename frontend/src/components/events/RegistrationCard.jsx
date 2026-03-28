import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  Ticket, Clock, Users, MapPin, Globe, AlertTriangle,
  CheckCircle, Loader2, XCircle, LogIn
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAuth } from '../../context/AuthContext';
import { useRegister } from '../../hooks/useEvents';
import { getTimeUntil, getRegStatusStyle, getSeatsInfo } from '../../utils/helpers';
import RegistrationForm from './RegistrationForm';

const RegistrationCard = ({ event, registration, onRegistrationChange }) => {
  const { isAuthenticated } = useAuth();
  const { register, cancel, isLoading } = useRegister();
  const navigate = useNavigate();

  const [showCancel, setShowCancel] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [countdown, setCountdown] = useState(() => getTimeUntil(event.registrationDeadline));

  const seats = getSeatsInfo(event);
  const regStatus = registration?.status;
  const regStyle = regStatus ? getRegStatusStyle(regStatus) : null;
  const hasCustomForm = true; // Always show registration form

  // Countdown timer
  useEffect(() => {
    if (!event.registrationDeadline) return;
    const interval = setInterval(() => {
      setCountdown(getTimeUntil(event.registrationDeadline));
    }, 60000);
    return () => clearInterval(interval);
  }, [event.registrationDeadline]);

  const fireConfetti = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#7C3AED', '#06B6D4', '#EC4899', '#10B981'],
    });
  };

  const handleRegister = async (formData = {}) => {
    const result = await register(event._id, formData);
    if (result.success) {
      setShowForm(false);
      fireConfetti();
      onRegistrationChange?.();
    }
    return result;
  };

  const handleCancel = async () => {
    const result = await cancel(event._id);
    if (result.success) {
      setShowCancel(false);
      onRegistrationChange?.();
    }
  };

  const seatsFilled = event.currentRegistrations || 0;
  const capacity = event.capacity;
  const seatPercent = capacity ? Math.min((seatsFilled / capacity) * 100, 100) : 0;

  // ─── Case 6: Not logged in ──────────────────────────────────
  if (!isAuthenticated) {
    return (
      <Card>
        <div className="text-center">
          <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-violet-500/10 flex items-center justify-center">
            <LogIn size={24} className="text-violet-400" />
          </div>
          <h3 className="text-base font-semibold text-white mb-1">Want to register?</h3>
          <p className="text-sm text-gray-500 mb-5">Log in to register for this event</p>
          <Link
            to="/login"
            className="block w-full py-3 rounded-xl text-sm font-semibold text-center bg-gradient-to-r from-violet-600 to-cyan-500 text-white hover:opacity-90 transition-opacity"
          >
            Login to Register
          </Link>
        </div>
      </Card>
    );
  }

  // ─── Case 1: No registration required ───────────────────────
  if (event.registrationRequired === false) {
    return (
      <Card>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
            <Ticket size={18} className="text-emerald-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-emerald-400">Free Entry</h3>
            <p className="text-xs text-gray-500">No registration needed</p>
          </div>
        </div>
        <p className="text-sm text-gray-400 mb-4">
          This event is open for all — just show up! No registration required.
        </p>
        <LocationInfo event={event} showLink={true} />
      </Card>
    );
  }

  // ─── Case 3: User IS registered ────────────────────────────
  if (registration && (regStatus === 'registered' || regStatus === 'waitlisted' || regStatus === 'attended')) {
    return (
      <Card>
        {/* Status badge */}
        <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold mb-4 ${regStyle.bg} ${regStyle.text} border ${regStyle.border}`}>
          {regStatus === 'registered' && <CheckCircle size={14} />}
          {regStyle.label}
        </div>

        {regStatus === 'registered' && (
          <>
            <p className="text-sm text-gray-400 mb-4">
              You're all set! You'll receive reminders 24h and 1h before the event.
            </p>
            <LocationInfo event={event} showLink={true} />
            {/* Cancel button */}
            {!showCancel ? (
              <button
                onClick={() => setShowCancel(true)}
                className="w-full mt-4 py-2.5 rounded-xl text-sm font-medium text-red-400 bg-red-500/[0.05] border border-red-500/20 hover:bg-red-500/10 transition-all"
              >
                Cancel Registration
              </button>
            ) : (
              <div className="mt-4 p-4 rounded-xl bg-red-500/[0.05] border border-red-500/20">
                <p className="text-sm text-gray-400 mb-3">Are you sure you want to cancel?</p>
                <div className="flex gap-2">
                  <button
                    onClick={handleCancel}
                    disabled={isLoading}
                    className="flex-1 py-2 rounded-lg text-sm font-semibold bg-red-500/15 text-red-400 hover:bg-red-500/25 transition-all disabled:opacity-50"
                  >
                    {isLoading ? 'Cancelling...' : 'Yes, Cancel'}
                  </button>
                  <button
                    onClick={() => setShowCancel(false)}
                    className="flex-1 py-2 rounded-lg text-sm font-semibold bg-white/[0.05] text-gray-300 hover:bg-white/[0.08] transition-all"
                  >
                    Keep
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {regStatus === 'waitlisted' && (
          <p className="text-sm text-gray-400">
            You're on the waitlist. We'll notify you if a spot opens up.
          </p>
        )}

        {regStatus === 'attended' && (
          <p className="text-sm text-gray-400">
            Thanks for attending! We hope you enjoyed the event.
          </p>
        )}
      </Card>
    );
  }

  // ─── Case 4: Event is full ─────────────────────────────────
  if (seats.full) {
    return (
      <Card>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
            <XCircle size={18} className="text-red-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-red-400">Event Full</h3>
            <p className="text-xs text-gray-500">All seats have been taken</p>
          </div>
        </div>
        <SeatsBar filled={seatsFilled} total={capacity} percent={seatPercent} />
      </Card>
    );
  }

  // ─── Case 5: Registration closed ──────────────────────────
  if (!event.isRegistrationOpen || event.status === 'completed' || event.status === 'cancelled') {
    return (
      <Card>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-gray-500/10 flex items-center justify-center">
            <Clock size={18} className="text-gray-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-400">Registration Closed</h3>
            <p className="text-xs text-gray-500">
              {event.status === 'cancelled' ? 'This event was cancelled' :
               event.status === 'completed' ? 'This event has ended' :
               countdown.expired ? 'Registration deadline has passed' : 'Registration is not available'}
            </p>
          </div>
        </div>
        {capacity && <SeatsBar filled={seatsFilled} total={capacity} percent={seatPercent} />}
      </Card>
    );
  }

  // ─── Case 2: Registration open + user NOT registered ──────
  return (
    <Card>
      <div className="flex items-center gap-3 mb-5">
        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
          <Ticket size={18} className="text-emerald-400" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-white">Register Now</h3>
          <p className="text-xs text-gray-500">
            {event.registrationType === 'team' ? 'Team registration' : 'Secure your spot'}
          </p>
        </div>
      </div>

      {/* Seats progress */}
      {capacity && <SeatsBar filled={seatsFilled} total={capacity} percent={seatPercent} />}

      {/* Deadline countdown */}
      {event.registrationDeadline && !countdown.expired && (
        <div className="mt-4 p-3 rounded-xl bg-amber-500/[0.05] border border-amber-500/15">
          <p className="text-xs text-amber-400 font-medium mb-1">Registration closes in</p>
          <div className="flex items-center gap-3">
            {countdown.days > 0 && (
              <CountdownUnit value={countdown.days} label="days" />
            )}
            <CountdownUnit value={countdown.hours} label="hrs" />
            <CountdownUnit value={countdown.minutes} label="min" />
          </div>
        </div>
      )}

      {/* Registration form or simple button */}
      {showForm && hasCustomForm ? (
        <div className="mt-5">
          <RegistrationForm event={event} onSubmit={handleRegister} isLoading={isLoading} />
        </div>
      ) : (
        <motion.button
          onClick={() => hasCustomForm ? setShowForm(true) : handleRegister()}
          disabled={isLoading}
          whileTap={{ scale: 0.97 }}
          className="relative w-full mt-5 py-3.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-violet-600 to-cyan-500
            hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
        >
          <span className="absolute inset-0 bg-gradient-to-r from-violet-600 to-cyan-500 rounded-xl animate-pulse opacity-30" />
          <span className="relative flex items-center justify-center gap-2">
            {isLoading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Registering...
              </>
            ) : (
              <>
                <Ticket size={16} /> {hasCustomForm ? 'Fill Registration Form' : 'Register Now'}
              </>
            )}
          </span>
        </motion.button>
      )}
    </Card>
  );
};

// ─── Sub-components ──────────────────────────────────────────────

const Card = ({ children }) => (
  <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/[0.06] backdrop-blur-sm">
    {children}
  </div>
);

const SeatsBar = ({ filled, total, percent }) => (
  <div className="mt-1">
    <div className="flex items-center justify-between text-xs mb-1.5">
      <span className="text-gray-400">{filled} / {total} seats filled</span>
      <span className={`font-medium ${percent >= 90 ? 'text-red-400' : percent >= 70 ? 'text-amber-400' : 'text-emerald-400'}`}>
        {Math.round(percent)}%
      </span>
    </div>
    <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${percent}%` }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className={`h-full rounded-full ${
          percent >= 90
            ? 'bg-gradient-to-r from-red-500 to-red-400'
            : percent >= 70
            ? 'bg-gradient-to-r from-amber-500 to-amber-400'
            : 'bg-gradient-to-r from-emerald-500 to-cyan-500'
        }`}
      />
    </div>
  </div>
);

const CountdownUnit = ({ value, label }) => (
  <div className="text-center">
    <span className="block text-lg font-bold text-white">{value}</span>
    <span className="text-[10px] text-gray-500 uppercase tracking-wider">{label}</span>
  </div>
);

const LocationInfo = ({ event, showLink }) => {
  if (event.locationType === 'physical' && event.location) {
    return (
      <div className="flex items-center gap-2 text-sm text-gray-400 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
        <MapPin size={14} className="text-gray-500 shrink-0" />
        <span>{event.location}</span>
      </div>
    );
  }
  if (event.locationType === 'online' && showLink && event.meetingLink) {
    return (
      <a
        href={event.meetingLink}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 text-sm text-cyan-400 p-3 rounded-xl bg-cyan-500/[0.05] border border-cyan-500/15 hover:bg-cyan-500/[0.08] transition-all"
      >
        <Globe size={14} className="shrink-0" />
        Join Online Meeting
      </a>
    );
  }
  if (event.locationType === 'hybrid') {
    return (
      <div className="space-y-2">
        {event.location && (
          <div className="flex items-center gap-2 text-sm text-gray-400 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
            <MapPin size={14} className="text-gray-500 shrink-0" />
            <span>{event.location}</span>
          </div>
        )}
        {showLink && event.meetingLink && (
          <a
            href={event.meetingLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm text-cyan-400 p-3 rounded-xl bg-cyan-500/[0.05] border border-cyan-500/15 hover:bg-cyan-500/[0.08] transition-all"
          >
            <Globe size={14} className="shrink-0" />
            Join Online Meeting
          </a>
        )}
      </div>
    );
  }
  return null;
};

export default RegistrationCard;
