import React, { useState, useEffect, Suspense, lazy } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useClubAdmin } from '../hooks/useClubAdmin';
import api from '../api/axios';
import AdminLayout from '../components/club-admin/AdminLayout';

const AdminOverview = lazy(() => import('../components/club-admin/AdminOverview'));
const EventsManager = lazy(() => import('../components/club-admin/EventsManager'));
const RegistrationsManager = lazy(() => import('../components/club-admin/RegistrationsManager'));
const MembersManager = lazy(() => import('../components/club-admin/MembersManager'));
const AnnouncementsManager = lazy(() => import('../components/club-admin/AnnouncementsManager'));
const ClubSettings = lazy(() => import('../components/club-admin/ClubSettings'));
const SettingsSection = lazy(() => import('../components/dashboard/SettingsSection'));

const SectionLoader = () => (
  <div className="space-y-4">
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {[0,1,2,3].map(i => <div key={i} className="h-24 rounded-xl bg-white/[0.04] animate-pulse" />)}
    </div>
    <div className="h-48 rounded-xl bg-white/[0.04] animate-pulse" />
  </div>
);

export default function ClubAdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('overview');
  const [selectedClubId, setSelectedClubId] = useState(null);
  const [allClubs, setAllClubs] = useState([]);
  const [clubsLoading, setClubsLoading] = useState(true);

  const isCollegeAdmin = user?.role === 'college_admin';

  // Fetch clubs this user can manage
  useEffect(() => {
    const loadClubs = async () => {
      setClubsLoading(true);
      try {
        if (isCollegeAdmin) {
          const res = await api.get('/admin/clubs?limit=100');
          const clubs = res.data?.data?.clubs || [];
          setAllClubs(clubs.map(c => ({ _id: c._id, name: c.name })));
        } else {
          // Club admin: fetch details for each club in clubsManaged
          const managed = user?.clubsManaged || [];
          const results = await Promise.all(
            managed.map(async (c) => {
              const id = typeof c === 'string' ? c : c._id || c;
              try {
                const res = await api.get(`/clubs/${id}`);
                const club = res.data?.data?.club;
                return club ? { _id: club._id, name: club.name } : null;
              } catch {
                return null;
              }
            })
          );
          setAllClubs(results.filter(Boolean));
        }
      } catch {
        setAllClubs([]);
      }
      setClubsLoading(false);
    };
    if (user) loadClubs();
  }, [user, isCollegeAdmin]);

  useEffect(() => {
    if (allClubs.length > 0 && !selectedClubId) {
      setSelectedClubId(allClubs[0]._id);
    }
  }, [allClubs, selectedClubId]);

  const { club, isLoading, refetch: refetchClub } = useClubAdmin(selectedClubId);

  // Check if user is the president
  const isPresident = isCollegeAdmin || club?.members?.some(m => {
    const userId = user?._id || user?.id;
    return (m.user?._id === userId || m.user === userId) && m.role === 'president';
  }) || user?.role === 'club_admin';

  // No clubs to manage
  if (!clubsLoading && allClubs.length === 0 && !isLoading) {
    return (
      <div className="min-h-screen bg-[#0A0A0F] flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400 mb-4">You don't have any clubs to manage.</p>
          <button onClick={() => navigate('/')} className="text-violet-400 hover:text-violet-300 text-sm">
            Go Home
          </button>
        </div>
      </div>
    );
  }

  const renderSection = () => {
    switch (activeSection) {
      case 'overview':
        return <AdminOverview club={club} onNavigate={setActiveSection} />;
      case 'events':
        return <EventsManager club={club} />;
      case 'registrations':
        return <RegistrationsManager club={club} />;
      case 'members':
        return <MembersManager club={club} isPresident={isPresident} />;
      case 'announcements':
        return <AnnouncementsManager club={club} />;
      case 'settings':
        return isPresident ? <ClubSettings club={club} onClubUpdated={refetchClub} /> : (
          <div className="text-center py-16">
            <p className="text-gray-400">Only the club president can access settings.</p>
          </div>
        );
      case 'profile':
        return <SettingsSection />;
      default:
        return <AdminOverview club={club} onNavigate={setActiveSection} />;
    }
  };

  const handleClubChange = (clubId) => {
    setSelectedClubId(clubId);
    setActiveSection('overview');
  };

  return (
    <AdminLayout
      club={club}
      activeSection={activeSection}
      onSectionChange={setActiveSection}
      allClubs={allClubs}
      selectedClubId={selectedClubId}
      onClubChange={handleClubChange}
    >
      <Suspense fallback={<SectionLoader />}>
        {renderSection()}
      </Suspense>
    </AdminLayout>
  );
}
