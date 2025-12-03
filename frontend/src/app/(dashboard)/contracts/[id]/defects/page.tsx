'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import {
  ExclamationTriangleIcon,
  PlusIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  ChatBubbleLeftRightIcon,
  PhotoIcon,
} from '@heroicons/react/24/outline';
import { defectsApi, contractsApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';

interface Defect {
  id: number;
  uuid: string;
  status: string;
  note?: string;
  images?: string[];
  noticedAt: string;
  createdAt: string;
  addedBy: {
    firstName: string;
    lastName: string;
    email: string;
    profileImage?: string;
  };
  replies?: Defect[];
}

interface Contract {
  id: number;
  uuid: string;
  jobNickName: string;
  status: string;
}

const statusConfig: Record<string, { bg: string; text: string; label: string }> = {
  PENDING: { bg: 'bg-amber-500/20', text: 'text-amber-400', label: 'Pending' },
  ACCEPTED: { bg: 'bg-blue-500/20', text: 'text-blue-400', label: 'Accepted' },
  REJECTED: { bg: 'bg-red-500/20', text: 'text-red-400', label: 'Rejected' },
  RESOLVED: { bg: 'bg-emerald-500/20', text: 'text-emerald-400', label: 'Resolved' },
  COMPLETE: { bg: 'bg-green-500/20', text: 'text-green-400', label: 'Complete' },
};

export default function ContractDefectsPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const [contract, setContract] = useState<Contract | null>(null);
  const [defects, setDefects] = useState<Defect[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showNewModal, setShowNewModal] = useState(false);
  const [newDefectNote, setNewDefectNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showReplyModal, setShowReplyModal] = useState<number | null>(null);
  const [replyNote, setReplyNote] = useState('');

  const isTrade = user?.roles?.includes('ROLE_TRADE');

  useEffect(() => {
    fetchData();
  }, [params.id]);

  const fetchData = async () => {
    try {
      const [contractRes, defectsRes] = await Promise.all([
        contractsApi.get(params.id as string),
        defectsApi.listForJob(params.id as string),
      ]);
      setContract(contractRes.data);
      setDefects(defectsRes.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
      toast.error('Failed to load defects');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateDefect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDefectNote.trim()) return;

    setIsSubmitting(true);
    try {
      await defectsApi.create({
        jobUuid: params.id as string,
        note: newDefectNote,
      });
      toast.success('Defect reported');
      setShowNewModal(false);
      setNewDefectNote('');
      fetchData();
    } catch (error) {
      toast.error('Failed to report defect');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReply = async (e: React.FormEvent, defectId: number) => {
    e.preventDefault();
    if (!replyNote.trim()) return;

    setIsSubmitting(true);
    try {
      await defectsApi.reply(defectId, { note: replyNote });
      toast.success('Reply added');
      setShowReplyModal(null);
      setReplyNote('');
      fetchData();
    } catch (error) {
      toast.error('Failed to add reply');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateStatus = async (defectId: number, status: string) => {
    try {
      await defectsApi.updateStatus(defectId, status);
      toast.success('Status updated');
      fetchData();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-2 border-brand-500/30 border-t-brand-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <Link
          href={`/contracts/${params.id}`}
          className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-4"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          Back to Contract
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Defects</h1>
            <p className="text-slate-400 mt-1">{contract?.jobNickName}</p>
          </div>
          {!isTrade && (
            <button onClick={() => setShowNewModal(true)} className="btn-primary">
              <PlusIcon className="w-5 h-5" />
              Report Defect
            </button>
          )}
        </div>
      </div>

      {/* Defects List */}
      {defects.length === 0 ? (
        <div className="card text-center py-16">
          <CheckCircleIcon className="w-16 h-16 text-emerald-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-white mb-2">No Defects Reported</h3>
          <p className="text-slate-400 mb-6">
            {isTrade
              ? 'No defects have been reported on this contract.'
              : 'If you notice any issues with the work, you can report them here.'}
          </p>
          {!isTrade && (
            <button onClick={() => setShowNewModal(true)} className="btn-primary">
              <PlusIcon className="w-5 h-5" />
              Report Defect
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {defects.map((defect, i) => {
            const status = statusConfig[defect.status] || statusConfig.PENDING;

            return (
              <motion.div
                key={defect.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="card"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center">
                      <ExclamationTriangleIcon className="w-5 h-5 text-amber-400" />
                    </div>
                    <div>
                      <p className="font-medium text-white">
                        Reported by {defect.addedBy.firstName} {defect.addedBy.lastName}
                      </p>
                      <p className="text-sm text-slate-500">
                        {format(new Date(defect.createdAt), 'MMM d, yyyy • h:mm a')}
                      </p>
                    </div>
                  </div>
                  <span className={`badge ${status.bg} ${status.text}`}>
                    {status.label}
                  </span>
                </div>

                {defect.note && (
                  <p className="text-slate-300 mb-4">{defect.note}</p>
                )}

                {defect.images && defect.images.length > 0 && (
                  <div className="flex gap-2 mb-4">
                    {defect.images.map((img, j) => (
                      <div
                        key={j}
                        className="w-20 h-20 rounded-lg bg-slate-800 overflow-hidden"
                      >
                        <img src={img} alt="" className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                )}

                {/* Replies */}
                {defect.replies && defect.replies.length > 0 && (
                  <div className="border-t border-slate-800 mt-4 pt-4">
                    <p className="text-sm font-medium text-slate-400 mb-3">Replies</p>
                    <div className="space-y-3">
                      {defect.replies.map((reply) => (
                        <div key={reply.id} className="pl-4 border-l-2 border-slate-700">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-medium text-white">
                              {reply.addedBy.firstName} {reply.addedBy.lastName}
                            </span>
                            <span className="text-xs text-slate-500">
                              {format(new Date(reply.createdAt), 'MMM d, h:mm a')}
                            </span>
                          </div>
                          <p className="text-sm text-slate-400">{reply.note}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-800">
                  <button
                    onClick={() => setShowReplyModal(defect.id)}
                    className="btn-ghost btn-sm"
                  >
                    <ChatBubbleLeftRightIcon className="w-4 h-4" />
                    Reply
                  </button>
                  {isTrade && defect.status === 'PENDING' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleUpdateStatus(defect.id, 'ACCEPTED')}
                        className="btn-secondary btn-sm"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(defect.id, 'REJECTED')}
                        className="btn-ghost btn-sm text-red-400"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                  {isTrade && defect.status === 'ACCEPTED' && (
                    <button
                      onClick={() => handleUpdateStatus(defect.id, 'RESOLVED')}
                      className="btn-primary btn-sm"
                    >
                      Mark Resolved
                    </button>
                  )}
                  {!isTrade && defect.status === 'RESOLVED' && (
                    <button
                      onClick={() => handleUpdateStatus(defect.id, 'COMPLETE')}
                      className="btn-primary btn-sm"
                    >
                      Confirm Fixed
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* New Defect Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowNewModal(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative w-full max-w-md card"
          >
            <h3 className="text-lg font-semibold text-white mb-4">Report a Defect</h3>
            <form onSubmit={handleCreateDefect}>
              <div className="mb-4">
                <label className="label">Description</label>
                <textarea
                  rows={4}
                  value={newDefectNote}
                  onChange={(e) => setNewDefectNote(e.target.value)}
                  placeholder="Describe the issue in detail..."
                  className="input resize-none"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="label">Photos (optional)</label>
                <div className="border-2 border-dashed border-slate-700 rounded-lg p-6 text-center">
                  <PhotoIcon className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                  <p className="text-slate-500 text-sm">Click to upload photos</p>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary flex-1"
                >
                  {isSubmitting ? 'Submitting...' : 'Report Defect'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Reply Modal */}
      {showReplyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowReplyModal(null)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative w-full max-w-md card"
          >
            <h3 className="text-lg font-semibold text-white mb-4">Add Reply</h3>
            <form onSubmit={(e) => handleReply(e, showReplyModal)}>
              <div className="mb-4">
                <textarea
                  rows={4}
                  value={replyNote}
                  onChange={(e) => setReplyNote(e.target.value)}
                  placeholder="Your reply..."
                  className="input resize-none"
                  required
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowReplyModal(null)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary flex-1"
                >
                  {isSubmitting ? 'Sending...' : 'Send Reply'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}

