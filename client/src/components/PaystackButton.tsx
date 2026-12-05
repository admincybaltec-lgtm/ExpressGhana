import { useState } from 'react';
import api from '../api/api';
import { Button } from './ui/Button';

export function PaystackButton({ email, amount, reference, label = 'Pay with Paystack' }: { email: string; amount: number; reference: string; label?: string }) {
  const [loading, setLoading] = useState(false);
  const handlePay = async () => {
    setLoading(true);
    try {
      const res = await api.post('/payments/initialize', { email, amount, reference, callback_url: window.location.origin + '/payment/verify' });
      if (res.data.authorization_url) {
        window.location.href = res.data.authorization_url;
      } else {
        alert('Payment initialization failed');
      }
    } catch (err: any) {
      alert(err.response?.data?.error || 'Payment failed');
    } finally {
      setLoading(false);
    }
  };
  return <Button onClick={handlePay} disabled={loading}>{loading ? 'Processing...' : label}</Button>;
}
