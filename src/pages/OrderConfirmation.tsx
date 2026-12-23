import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { CheckCircle, PackageOpen, ArrowRight } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useProducts } from '../hooks/useProducts';
import confetti from 'canvas-confetti';

export default function OrderConfirmation() {
  const { orders } = useStore();
  const products = useProducts();

  const recentOrders = orders
    .filter(o => o.status === 'to-unbox')
    .slice(-5)
    .reverse();

  useEffect(() => {
    const timer = setTimeout(() => {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.5 },
        colors: ['#85e0e0', '#5ecfcf', '#ffffff', '#1c1917'],
      });
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen pt-24 sm:pt-32 pb-24 px-6 flex flex-col items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', damping: 20, stiffness: 200 }}
        className="max-w-lg w-full text-center"
      >
        {/* Success icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', damping: 12, stiffness: 200 }}
          className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-8"
        >
          <CheckCircle className="w-12 h-12 text-green-500" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-3xl sm:text-4xl font-display font-black text-gray-900 mb-3"
        >
          Order Confirmed!
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-gray-500 text-lg mb-10"
        >
          Your blind boxes are on their way. Time to unbox!
        </motion.p>

        {/* Boxes ready to unbox */}
        {recentOrders.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-gray-50 rounded-2xl p-6 mb-8 text-left"
          >
            <div className="flex items-center gap-2 mb-4">
              <PackageOpen className="w-5 h-5 text-[#5ecfcf]" />
              <span className="font-bold text-gray-900 text-sm uppercase tracking-wider">
                Ready to Unbox ({recentOrders.length} box{recentOrders.length > 1 ? 'es' : ''})
              </span>
            </div>
            <div className="space-y-3">
              {recentOrders.map((order) => {
                const series = products.find(p => p.id === order.seriesId);
                return (
                  <div key={order.id} className="flex items-center gap-3 py-2 border-b border-gray-200 last:border-0">
                    {series && (
                      <div className="w-10 h-10 bg-white rounded-lg p-1 shrink-0">
                        <img src={series.image} alt={series.name} className="w-full h-full object-contain mix-blend-multiply" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-gray-900 truncate">{series?.name ?? 'Blind Box'}</p>
                      <p className="text-xs text-gray-400">#{order.id.toUpperCase()}</p>
                    </div>
                    <span className="text-xs bg-[#85e0e0] text-black font-bold px-3 py-1 rounded-full shrink-0">
                      WAITING
                    </span>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Delivery estimate */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-black text-white rounded-2xl p-6 mb-8 text-left"
        >
          <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">Estimated Delivery</p>
          <p className="text-lg font-bold">3–7 Business Days</p>
          <p className="text-sm text-gray-400 mt-1">You can follow the delivery status in your profile.</p>
        </motion.div>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="flex flex-col sm:flex-row gap-4"
        >
          <Link
            to="/unboxing"
            className="flex-1 flex items-center justify-center gap-2 bg-[#85e0e0] text-black px-6 py-4 rounded-full font-bold hover:bg-[#5ecfcf] transition-colors"
          >
            <PackageOpen className="w-5 h-5" />
            Go to Unboxing Room
          </Link>
          <Link
            to="/product"
            className="flex-1 flex items-center justify-center gap-2 border border-gray-300 text-gray-700 px-6 py-4 rounded-full font-bold hover:bg-gray-50 transition-colors"
          >
            Continue Shopping
            <ArrowRight className="w-5 h-5" />
          </Link>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="text-xs text-gray-400 mt-8"
        >
          Track your order in{' '}
          <Link to="/profile" className="underline hover:text-gray-600 transition-colors">My Profile → My Orders</Link>
        </motion.p>
      </motion.div>
    </div>
  );
}
