import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { AlertCircle, Info, ArrowRight } from 'lucide-react';
import { AuthContext } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PixelOilMatrix } from '@/components/pixel/PixelOilMatrix';
import { PixelBrandMark } from '@/components/pixel/PixelBrandMark';
import { isLocalReview } from '@/lib/utils';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, user } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('expired')) {
      setInfoMsg('Your session has expired. Please log in again.');
    } else if (params.get('add')) {
      setInfoMsg('Log in to save this oil to your cart.');
    } else if (params.get('signup') === 'success') {
      setInfoMsg('Account created successfully. Please log in.');
    }
  }, [location]);

  useEffect(() => {
    if (user) {
      if (user.role === 'ADMIN') {
        navigate('/admin/dashboard');
      } else {
        const returnTo = location.state?.returnTo;
        navigate(typeof returnTo === 'string' && /^\/products\/\d+$/.test(returnTo) ? returnTo : '/', { replace: true });
      }
    }
  }, [user, navigate, location.state]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setLoading(true);

    const result = await login(email, password);
    setLoading(false);

    if (!result.success) {
      setErrorMsg(result.message);
    }
  };

  const fillDemo = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
  };

  return (
    <div className="psk-container py-10 md:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-border bg-surface overflow-hidden shadow-md">
        {/* Left Heritage Panel */}
        <div className="lg:col-span-5 relative bg-[#19120b] text-[#f5ede0] p-8 sm:p-10 flex flex-col justify-between overflow-hidden">
          <PixelOilMatrix variant="dark" cellSize={14} />
          <div className="relative z-10 space-y-6">
            <PixelBrandMark size={44} />
            <div className="space-y-3">
              <p className="font-code text-xs uppercase tracking-[0.14em] text-[#d49b28]">
                ADUR · KARNATAKA
              </p>
              <h2 className="font-heading text-3xl font-normal text-[#fdf9f2] leading-tight">
                Pure cold-pressed oils, straight from our wooden press
              </h2>
              <p className="text-sm text-[#cbb9a1] leading-relaxed">
                Sign in to manage your cart, track deliveries, or access the store administration console.
              </p>
            </div>
          </div>

          {isLocalReview && <div className="relative z-10 mt-8 rounded-xl border border-[#3b2c1d] bg-[#221910]/90 p-4 space-y-2.5">
            <p className="font-code text-xs uppercase tracking-wider text-[#d49b28]">
              Quick Demo Fill
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fillDemo('john@gmail.com', 'password123')}
                className="rounded-md border border-[#493726] bg-[#19120b] px-3 py-2 text-left text-xs hover:border-[#d49b28] transition-colors cursor-pointer"
              >
                <span className="block font-semibold text-[#fdf9f2]">Customer</span>
                <span className="font-code text-[11px] text-[#b39d82]">john@gmail.com</span>
              </button>
              <button
                type="button"
                onClick={() => fillDemo('admin@oilshop.com', 'adminpassword')}
                className="rounded-md border border-[#493726] bg-[#19120b] px-3 py-2 text-left text-xs hover:border-[#d49b28] transition-colors cursor-pointer"
              >
                <span className="block font-semibold text-[#fdf9f2]">Admin</span>
                <span className="font-code text-[11px] text-[#b39d82]">admin@oilshop.com</span>
              </button>
            </div>
          </div>}
        </div>

        {/* Right Form */}
        <div className="lg:col-span-7 p-6 sm:p-10 md:p-12 flex items-center justify-center">
          <Card className="w-full max-w-md border-0 shadow-none bg-transparent">
            <CardHeader className="px-0 pt-0">
              <CardTitle className="text-3xl font-normal">Welcome Back</CardTitle>
              <CardDescription>Login to your Parvati Shankar Oils account</CardDescription>
            </CardHeader>
            <CardContent className="px-0 pb-0 space-y-5">
              {errorMsg && (
                <div className="flex items-center gap-2 rounded-lg border border-error/30 bg-error-muted px-3.5 py-2.5 text-sm text-status-error">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}
              {infoMsg && (
                <div className="flex items-center gap-2 rounded-lg border border-info/30 bg-info-muted px-3.5 py-2.5 text-sm text-status-info">
                  <Info className="h-4 w-4 shrink-0" />
                  <span>{infoMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    type="password"
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                  />
                </div>

                <Button type="submit" variant="amber" size="lg" disabled={loading} className="w-full">
                  {loading ? 'Logging in...' : 'Login'}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </form>

              <p className="text-sm text-secondary text-center pt-2">
                Don&apos;t have an account?{' '}
                <Link to="/signup" className="font-semibold text-accent hover:underline">
                  Create one
                </Link>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Login;
