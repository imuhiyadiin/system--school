'use client';

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/components/ui/toast';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { GraduationCap, ShieldAlert } from 'lucide-react';

const schema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const { login } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = React.useState(false);

  useEffect(() => {
    if (searchParams.get('expired') === 'true') {
      toast('Your session has expired. Please sign in again.', 'info');
    }
  }, [searchParams, toast]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      await login(data);
      toast('Login authenticated! Redirecting to verification step...', 'success');
      
      // Store credentials in sessionStorage securely to autofill the verification step if desired
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('temp_user', data.username);
        sessionStorage.setItem('temp_pass', data.password);
      }
      
      router.push('/auth/verify');
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Authentication failed. Please check credentials.';
      toast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-slate-950 px-4 py-12 overflow-hidden">
      {/* Background accents */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-blue-500/10 blur-[80px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-80 h-80 rounded-full bg-indigo-500/10 blur-[80px] pointer-events-none" />

      <Card className="w-full max-w-md glass-panel relative z-10 border-slate-800/80">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-2">
            <div className="p-2.5 rounded-xl bg-blue-600/10 border border-blue-500/20 text-blue-500">
              <GraduationCap className="w-8 h-8" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold tracking-wide">Welcome Back</CardTitle>
          <CardDescription className="text-slate-400">Sign in to your account to access resources.</CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Username"
              placeholder="e.g. student1 or admin"
              error={errors.username?.message}
              {...register('username')}
            />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              error={errors.password?.message}
              {...register('password')}
            />

            <Button type="submit" className="w-full mt-6" isLoading={loading}>
              Sign In
            </Button>
          </form>
        </CardContent>

        <CardFooter className="flex flex-col space-y-4 border-t border-slate-900/60 pt-4 mt-6">
          <div className="flex items-center space-x-2 text-xs text-amber-500/90 bg-amber-950/20 px-3 py-2 rounded-lg border border-amber-500/10 w-full justify-center">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>Requires verification step on the next screen.</span>
          </div>
          <p className="text-sm text-slate-400">
            Don't have an account?{' '}
            <Link href="/auth/register" className="font-semibold text-blue-500 hover:text-blue-400 transition-colors">
              Sign Up
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
