'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import {
  UserGroupIcon,
  UserPlusIcon,
  CheckIcon,
  XMarkIcon,
  TrashIcon,
  EnvelopeIcon,
  MagnifyingGlassIcon,
} from '@heroicons/react/24/outline';
import { connectionsApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';

interface Connection {
  id: number;
  status: string;
  createdAt: string;
  isSentByMe: boolean;
  user: {
    id: number;
    uuid: string;
    firstName: string;
    lastName: string;
    email: string;
    profileImage?: string;
    trade?: {
      companyName?: string;
      tradeName?: string;
    };
    owner?: any;
  };
}

interface Invite {
  id: number;
  email: string;
  code: string;
  expiresAt: string;
  acceptedAt?: string;
  createdAt: string;
}

export default function ConnectionsPage() {
  const { user } = useAuthStore();
  const [connections, setConnections] = useState<Connection[]>([]);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviting, setInviting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [connectionsRes, invitesRes] = await Promise.all([
        connectionsApi.list(),
        connectionsApi.invites(),
      ]);
      setConnections(connectionsRes.data);
      setInvites(invitesRes.data);
    } catch (error) {
      console.error('Failed to fetch connections:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAccept = async (id: number) => {
    try {
      await connectionsApi.accept(id);
      toast.success('Connection accepted!');
      fetchData();
    } catch (error) {
      toast.error('Failed to accept connection');
    }
  };

  const handleReject = async (id: number) => {
    try {
      await connectionsApi.reject(id);
      toast.success('Connection rejected');
      fetchData();
    } catch (error) {
      toast.error('Failed to reject connection');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Remove this connection?')) return;
    try {
      await connectionsApi.delete(id);
      toast.success('Connection removed');
      fetchData();
    } catch (error) {
      toast.error('Failed to remove connection');
    }
  };

  const handleSendInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail) return;
    
    setInviting(true);
    try {
      await connectionsApi.createInvite({ email: inviteEmail });
      toast.success('Invitation sent!');
      setInviteEmail('');
      setShowInviteModal(false);
      fetchData();
    } catch (error) {
      toast.error('Failed to send invitation');
    } finally {
      setInviting(false);
    }
  };

  const handleDeleteInvite = async (id: number) => {
    try {
      await connectionsApi.deleteInvite(id);
      toast.success('Invite cancelled');
      fetchData();
    } catch (error) {
      toast.error('Failed to cancel invite');
    }
  };

  const pendingReceived = connections.filter(c => c.status === 'pending' && !c.isSentByMe);
  const pendingSent = connections.filter(c => c.status === 'pending' && c.isSentByMe);
  const connected = connections.filter(c => c.status === 'connected');

  const filteredConnected = connected.filter(c =>
    `${c.user.firstName} ${c.user.lastName} ${c.user.email}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-2 border-brand-500/30 border-t-brand-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Connections</h1>
          <p className="text-slate-400 mt-1">
            {connected.length} connection{connected.length !== 1 ? 's' : ''}
          </p>
        </div>
        <button onClick={() => setShowInviteModal(true)} className="btn-primary">
          <UserPlusIcon className="w-5 h-5" />
          Invite Someone
        </button>
      </div>

      {/* Pending Requests Received */}
      {pendingReceived.length > 0 && (
        <div className="card">
          <h2 className="text-lg font-semibold text-white mb-4">
            Pending Requests ({pendingReceived.length})
          </h2>
          <div className="space-y-3">
            {pendingReceived.map((connection) => (
              <div
                key={connection.id}
                className="flex items-center justify-between p-4 rounded-lg bg-slate-800/30 border border-slate-700/30"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-500 to-amber-500 flex items-center justify-center">
                    <span className="text-white font-medium">
                      {connection.user.firstName[0]}{connection.user.lastName[0]}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-white">
                      {connection.user.firstName} {connection.user.lastName}
                    </p>
                    <p className="text-sm text-slate-400">{connection.user.email}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleAccept(connection.id)}
                    className="btn-primary btn-sm"
                  >
                    <CheckIcon className="w-4 h-4" />
                    Accept
                  </button>
                  <button
                    onClick={() => handleReject(connection.id)}
                    className="btn-secondary btn-sm"
                  >
                    <XMarkIcon className="w-4 h-4" />
                    Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pending Requests Sent */}
      {pendingSent.length > 0 && (
        <div className="card">
          <h2 className="text-lg font-semibold text-white mb-4">
            Sent Requests ({pendingSent.length})
          </h2>
          <div className="space-y-3">
            {pendingSent.map((connection) => (
              <div
                key={connection.id}
                className="flex items-center justify-between p-4 rounded-lg bg-slate-800/30 border border-slate-700/30"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-slate-700 flex items-center justify-center">
                    <span className="text-slate-300 font-medium">
                      {connection.user.firstName[0]}{connection.user.lastName[0]}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-white">
                      {connection.user.firstName} {connection.user.lastName}
                    </p>
                    <p className="text-sm text-slate-400">{connection.user.email}</p>
                  </div>
                </div>
                <span className="badge badge-yellow">Pending</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pending Invites */}
      {invites.filter(i => !i.acceptedAt).length > 0 && (
        <div className="card">
          <h2 className="text-lg font-semibold text-white mb-4">
            Pending Invitations ({invites.filter(i => !i.acceptedAt).length})
          </h2>
          <div className="space-y-3">
            {invites.filter(i => !i.acceptedAt).map((invite) => (
              <div
                key={invite.id}
                className="flex items-center justify-between p-4 rounded-lg bg-slate-800/30 border border-slate-700/30"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-slate-700 flex items-center justify-center">
                    <EnvelopeIcon className="w-5 h-5 text-slate-400" />
                  </div>
                  <div>
                    <p className="font-medium text-white">{invite.email}</p>
                    <p className="text-sm text-slate-500">
                      Sent {format(new Date(invite.createdAt), 'MMM d, yyyy')}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteInvite(invite.id)}
                  className="p-2 text-slate-400 hover:text-red-400 transition-colors"
                >
                  <TrashIcon className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Connected */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">
            Your Connections
          </h2>
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input pl-9 py-1.5 text-sm w-48"
            />
          </div>
        </div>

        {filteredConnected.length === 0 ? (
          <div className="text-center py-12">
            <UserGroupIcon className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-white mb-2">
              {search ? 'No matches found' : 'No connections yet'}
            </h3>
            <p className="text-slate-400 mb-6">
              {search ? 'Try a different search' : 'Invite clients or trades to connect'}
            </p>
            {!search && (
              <button onClick={() => setShowInviteModal(true)} className="btn-primary">
                <UserPlusIcon className="w-5 h-5" />
                Invite Someone
              </button>
            )}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredConnected.map((connection, i) => (
              <motion.div
                key={connection.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="p-4 rounded-xl bg-slate-800/30 border border-slate-700/30 hover:border-slate-700 transition-colors group"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-500 to-amber-500 flex items-center justify-center">
                      {connection.user.profileImage ? (
                        <img
                          src={connection.user.profileImage}
                          alt=""
                          className="w-full h-full rounded-full object-cover"
                        />
                      ) : (
                        <span className="text-white font-medium">
                          {connection.user.firstName[0]}{connection.user.lastName[0]}
                        </span>
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-white">
                        {connection.user.firstName} {connection.user.lastName}
                      </p>
                      <p className="text-sm text-slate-400">
                        {connection.user.trade?.companyName || connection.user.email}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(connection.id)}
                    className="p-1.5 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowInviteModal(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative w-full max-w-md card"
          >
            <h3 className="text-lg font-semibold text-white mb-4">Invite Someone</h3>
            <form onSubmit={handleSendInvite}>
              <div className="mb-4">
                <label className="label">Email Address</label>
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="input"
                  required
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowInviteModal(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={inviting}
                  className="btn-primary flex-1"
                >
                  {inviting ? 'Sending...' : 'Send Invite'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}

