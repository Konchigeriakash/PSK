import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AlertCircle, ArrowRight } from 'lucide-react';
import { AuthContext } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PixelOilMatrix } from '@/components/pixel/PixelOilMatrix';
import { PixelBrandMark } from '@/components/pixel/PixelBrandMark';

const Signup = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const { signup, user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (password.length < 12) {
      setErrorMsg('Password must be at least 12 characters.');
      return;
    }

    setLoading(true);
    const result = await signup(name, email, password, phone);
    setLoading(false);

    if (result.success) {
      navigate('/login?signup=success');
    } else {
      setErrorMsg(result.message);
    }
  };

  return (
    <div className="psk-container py-10 md:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-border bg-surface overflow-hidden shadow-md">
        <div className="lg:col-span-5 relative bg-[#19120b] text-[#f5ede0] p-8 sm:p-10 flex flex-col justify-between overflow-hidden">
          <PixelOilMatrix variant="dark" cellSize={14} />
          <div className="relative z-10 space-y-6">
            <PixelBrandMark size={44} />
            <div className="space-y-3">
              <p className="font-code text-xs uppercase tracking-[0.14em] text-[#d49b28]">
                PARVATI SHANKAR UNIT
              </p>
              <h2 className="font-heading text-3xl font-normal text-[#fdf9f2] leading-tight">
                Fresh wooden ghani oils delivered to your kitchen
              </h2>
              <p className="text-sm text-[#cbb9a1] leading-relaxed">
                Create an account to save your cart, repeat past orders, and confirm dispatches directly over WhatsApp.
              </p>
            </div>
          </div>
          <p className="relative z-10 font-code text-xs text-[#b39d82] mt-8">
            Adur Market Rd · +91 9663136842
          </p>
        </div>

        <div className="lg:col-span-7 p-6 sm:p-10 md:p-12 flex items-center justify-center">
          <Card className="w-full max-w-md border-0 shadow-none bg-transparent">
            <CardHeader className="px-0 pt-0">
              <CardTitle className="text-3xl font-normal">Create Account</CardTitle>
              <CardDescription>Register to order wood-pressed edible oils</CardDescription>
            </CardHeader>
            <CardContent className="px-0 pb-0 space-y-5">
              {errorMsg && (
                <div className="flex items-center gap-2 rounded-lg border border-error/30 bg-error-muted px-3.5 py-2.5 text-sm text-status-error">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    type="text"
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ravi Kulkarni"
                    required
                  />
                </div>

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
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    type="tel"
                    id="phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 919876543210"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password (min. 12 characters)</Label>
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
                  {loading ? 'Creating Account...' : 'Sign Up'}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </form>

              <p className="text-sm text-secondary text-center pt-2">
                Already have an account?{' '}
                <Link to="/login" className="font-semibold text-accent hover:underline">
                  Login
                </Link>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Signup;
