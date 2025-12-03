'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  DocumentTextIcon,
  CheckCircleIcon,
  ArrowLeftIcon,
  PencilIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import { contractsApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';

interface Contract {
  id: number;
  uuid: string;
  jobNickName: string;
  status: string;
  totalCostInc: string;
  worksDescription?: string;
  owner?: any;
  trade?: any;
  ownerSignedOn?: string;
  tradeSignedOn?: string;
}

export default function SignContractPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [contract, setContract] = useState<Contract | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSigning, setIsSigning] = useState(false);
  const [printedName, setPrintedName] = useState('');
  const [title, setTitle] = useState('');
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);
  const [agreed, setAgreed] = useState(false);

  const isTrade = user?.roles?.includes('ROLE_TRADE');

  useEffect(() => {
    fetchContract();
    if (user) {
      setPrintedName(`${user.firstName} ${user.lastName}`);
    }
  }, [params.id, user]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = canvas.offsetWidth * 2;
    canvas.height = canvas.offsetHeight * 2;
    ctx.scale(2, 2);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#e97316';
  }, [contract]);

  const fetchContract = async () => {
    try {
      const response = await contractsApi.get(params.id as string);
      setContract(response.data);
    } catch (error) {
      console.error('Failed to fetch contract:', error);
      toast.error('Failed to load contract');
    } finally {
      setIsLoading(false);
    }
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    setIsDrawing(true);
    setHasSignature(true);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ('touches' in e ? e.touches[0].clientX : e.clientX) - rect.left;
    const y = ('touches' in e ? e.touches[0].clientY : e.clientY) - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ('touches' in e ? e.touches[0].clientX : e.clientX) - rect.left;
    const y = ('touches' in e ? e.touches[0].clientY : e.clientY) - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
  };

  const handleSign = async () => {
    if (!contract || !hasSignature || !printedName || !agreed) {
      toast.error('Please complete all required fields');
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    setIsSigning(true);

    try {
      const signatureData = canvas.toDataURL('image/png');

      await contractsApi.sign(contract.id, {
        signature: signatureData,
        printedName,
        title,
      });

      toast.success('Contract signed successfully!');
      router.push(`/contracts/${contract.uuid}`);
    } catch (error) {
      console.error('Failed to sign:', error);
      toast.error('Failed to sign contract');
    } finally {
      setIsSigning(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-2 border-brand-500/30 border-t-brand-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!contract) return null;

  // Check if user can sign
  const canSign = isTrade 
    ? contract.ownerSignedOn && !contract.tradeSignedOn 
    : !contract.ownerSignedOn;

  if (!canSign) {
    return (
      <div className="max-w-2xl mx-auto text-center py-16">
        <CheckCircleIcon className="w-16 h-16 text-emerald-400 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-white mb-2">
          {isTrade ? 'Waiting for customer signature' : 'Already signed'}
        </h2>
        <p className="text-slate-400 mb-6">
          {isTrade 
            ? 'The customer needs to sign first before you can sign.'
            : 'This contract has already been signed by you.'}
        </p>
        <button
          onClick={() => router.push(`/contracts/${contract.uuid}`)}
          className="btn-primary"
        >
          View Contract
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => router.push(`/contracts/${contract.uuid}`)}
          className="flex items-center gap-2 text-slate-400 hover:text-white mb-4"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          Back to Contract
        </button>
        <h1 className="text-2xl font-bold text-white">Sign Contract</h1>
        <p className="text-slate-400 mt-1">{contract.jobNickName}</p>
      </div>

      {/* Contract Summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card mb-6"
      >
        <h2 className="text-lg font-semibold text-white mb-4">Contract Summary</h2>
        <div className="space-y-4 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-400">Contract Value</span>
            <span className="text-white font-medium">£{parseFloat(contract.totalCostInc || '0').toLocaleString()}</span>
          </div>
          {contract.worksDescription && (
            <div>
              <span className="text-slate-400">Work Description</span>
              <p className="text-slate-300 mt-1 line-clamp-3">{contract.worksDescription}</p>
            </div>
          )}
        </div>
      </motion.div>

      {/* Signature Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card"
      >
        <h2 className="text-lg font-semibold text-white mb-6">Your Signature</h2>

        {/* Signature Canvas */}
        <div className="mb-6">
          <label className="label mb-2">Draw your signature</label>
          <div className="relative">
            <canvas
              ref={canvasRef}
              className="w-full h-40 rounded-lg border-2 border-dashed border-slate-700 bg-slate-800/50 cursor-crosshair touch-none"
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
            />
            {!hasSignature && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="text-slate-500 flex items-center gap-2">
                  <PencilIcon className="w-5 h-5" />
                  Sign here
                </span>
              </div>
            )}
          </div>
          {hasSignature && (
            <button
              type="button"
              onClick={clearSignature}
              className="mt-2 text-sm text-slate-400 hover:text-red-400 flex items-center gap-1"
            >
              <TrashIcon className="w-4 h-4" />
              Clear signature
            </button>
          )}
        </div>

        {/* Printed Name */}
        <div className="mb-4">
          <label className="label">Printed Name</label>
          <input
            type="text"
            className="input"
            value={printedName}
            onChange={(e) => setPrintedName(e.target.value)}
            placeholder="Your full name"
          />
        </div>

        {/* Title (optional) */}
        <div className="mb-6">
          <label className="label">
            Title <span className="text-slate-500">(optional)</span>
          </label>
          <input
            type="text"
            className="input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Director, Owner"
          />
        </div>

        {/* Agreement */}
        <label className="flex items-start gap-3 p-4 rounded-lg bg-slate-800/30 border border-slate-700/30 cursor-pointer mb-6">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-1 w-4 h-4 rounded border-slate-600 bg-slate-800 text-brand-500 focus:ring-brand-500"
          />
          <div>
            <p className="text-white font-medium">I agree to the terms of this contract</p>
            <p className="text-sm text-slate-400 mt-1">
              By checking this box and signing, I acknowledge that I have read, understood, 
              and agree to be bound by all terms and conditions set forth in this contract.
            </p>
          </div>
        </label>

        {/* Submit */}
        <button
          onClick={handleSign}
          disabled={isSigning || !hasSignature || !printedName || !agreed}
          className="btn-primary w-full"
        >
          {isSigning ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <CheckCircleIcon className="w-5 h-5" />
              Sign Contract
            </>
          )}
        </button>
      </motion.div>
    </div>
  );
}

