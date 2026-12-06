import { useState } from 'react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';

export function PaymentModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [txId, setTxId] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
        {!submitted ? (
          <>
            <h3 className="text-lg font-bold mb-4">Payment Details</h3>
            <p className="text-sm text-gray-600 mb-2">Mobile Money (MoMo): <span className="font-semibold">0594481277</span></p>
            <p className="text-sm text-gray-600 mb-4">Bank Account: <span className="font-semibold">3452001002899</span></p>
            <label className="label">Transaction ID</label>
            <Input value={txId} onChange={(e) => setTxId(e.target.value)} placeholder="Enter transaction ID" />
            <div className="mt-4 flex gap-2">
              <Button className="flex-1" onClick={() => setSubmitted(true)} disabled={!txId}>Submit</Button>
              <Button variant="outline" onClick={onClose}>Cancel</Button>
            </div>
          </>
        ) : (
          <div className="text-center">
            <h3 className="text-lg font-bold mb-2">Thank you for choosing us</h3>
            <p className="text-sm text-gray-600 mb-4">Your payment has been recorded. A confirmation email has been sent.</p>
            <Button onClick={onClose}>Close</Button>
          </div>
        )}
      </div>
    </div>
  );
}
