// app/(public)/auth/sso-callback/page.tsx
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import LoadingSpinner from '@/components/ui/loading-spinner';
import { toast } from 'sonner';

function decodeJWT(token: string): any {
  try {
    const payload = token.split(".")[1];
    const decoded = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(decoded);
  } catch (e) {
    console.error("Invalid JWT:", e);
    return null;
  }
}

export default function SsoCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    const handleSsoCallback = () => {
      const params = new URLSearchParams(window.location.search);
      const gatewayJwt = params.get('token');
      const ssoToken = params.get('sso_token');
      const email = params.get('email');

      console.log('SSO Callback Params:', { gatewayJwt, ssoToken, email });

      // ✅ CASE 1: EXISTING USER (has gatewayJwt)
      if (gatewayJwt) {
        try {
          // 🚨 CLEAR PREVIOUS USER DATA FIRST
          localStorage.removeItem('userProfile');
          localStorage.removeItem('registration_primary');
          localStorage.removeItem('sso_email');
          localStorage.removeItem('sso_token');
          
          // Decode JWT to get role and email
          const decoded = decodeJWT(gatewayJwt);
          const userRole = decoded?.role;
          const userEmail = decoded?.sub; // This should be harikrishnakharikrishnak42@gmail.com
          
          console.log('Decoded JWT:', decoded);
          console.log('User role:', userRole);
          console.log('User email from JWT:', userEmail);
          
          // Store new token
          localStorage.setItem('jwt', gatewayJwt);
          
          // Store correct user profile
          const userProfile = {
            email: userEmail,
            role: userRole,
            username: userEmail?.split('@')[0] || ''
          };
          localStorage.setItem('userProfile', JSON.stringify(userProfile));
          
          toast.success('Signed in successfully!');
          
          // Redirect based on role
          if (userRole === 'MANAGER') {
            router.replace('/dashboard/manager');
          } else if (userRole === 'MEMBER') {
            router.replace('/dashboard/team-member');
          } else {
            router.replace('/dashboard');
          }
        } catch (error) {
          console.error('JWT error:', error);
          toast.error('Authentication error');
          router.replace('/auth/login');
        }
        return;
      }

      // ✅ CASE 2: NEW USER (has email + ssoToken)
      else if (email && ssoToken) {
        // Clear previous data
        localStorage.removeItem('userProfile');
        localStorage.removeItem('registration_primary');
        
        // Store new SSO data
        localStorage.setItem('sso_email', email);
        localStorage.setItem('sso_token', ssoToken);
        
        const redirectUrl = `/auth/register?${new URLSearchParams({
          email: email,
          sso_token: ssoToken,
          sso: '1'
        }).toString()}`;
        
        router.replace(redirectUrl);
      }

      // ❌ CASE 3: INVALID SSO RESPONSE
      else {
        toast.error('Invalid SSO login attempt');
        router.replace('/auth/register');
      }
    };

    handleSsoCallback();
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <LoadingSpinner message="Completing sign-in..." />
    </div>
  );
}