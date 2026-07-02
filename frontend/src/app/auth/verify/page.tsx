'use client';

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/components/ui/toast';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { ShieldCheck, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const schema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

type FormData = z.infer<typeof schema>;

export default function VerifyPage() {
  const { verifyCredentials } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  // Prefill from sessionStorage if available
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const username = sessionStorage.getItem('temp_user');
      const password = sessionStorage.getItem('temp_pass');
      if (username) setValue('username', username);
      if (password) setValue('password', password);
    }
  }, [setValue]);

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const result = await verifyCredentials(data);
      toast('Identity verified! Redirecting to dashboard...', 'success');

      // Clear temp credentials
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem('temp_user');
        sessionStorage.removeItem('temp_pass');
      }

      // Redirect based on role
      if (result.user.role === 'ADMIN') {
        router.replace('/admin/dashboard');
      } else {
        router.replace('/student/dashboard');
      }
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Verification failed. Try again.';
      toast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-slate-950 px-4 py-12 overflow-hidden">
      {/* Background visual graphics */}
      <div className="absolute top-1/3 left-1/3 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-blue-500/10 blur-[90px] pointer-events-none" />
      <div className="absolute bottom-1/3 right-1/3 translate-x-1/2 translate-y-1/2 w-96 h-96 rounded-full bg-indigo-500/10 blur-[90px] pointer-events-none" />

      <Card className="w-full max-w-md glass-panel relative z-10 border-slate-800/80">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-2">
            <div className="p-2.5 rounded-xl bg-emerald-600/10 border border-emerald-500/20 text-emerald-500">
              <ShieldCheck className="w-8 h-8" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold tracking-wide">Security Verification</CardTitle>
          <CardDescription className="text-slate-400">
            Please re-enter your credentials to verify your role and gain access.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Username"
              placeholder="Username"
              error={errors.username?.message}
              {...register('username')}
            />
            <Input
              label="Confirm Password"
              type="password"
              placeholder="Confirm Password"
              error={errors.password?.message}
              {...register('password')}
            />

            <div className="flex flex-col space-y-3 mt-6">
              <Button type="submit" className="w-full" isLoading={loading}>
                Verify & Continue
              </Button>
              <Link
                href="/auth/login"
                className="flex items-center justify-center text-xs font-semibold text-slate-500 hover:text-slate-300 transition-colors py-2"
              >
                <ArrowLeft className="w-3.5 h-3.5 mr-1" />
                Back to Sign In
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
