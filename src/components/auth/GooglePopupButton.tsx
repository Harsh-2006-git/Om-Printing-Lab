'use client';

import React, { useEffect, useRef, useState } from 'react';
import { signIn } from 'next-auth/react';
import { Loader2 } from 'lucide-react';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
            ux_mode?: 'popup' | 'redirect';
            auto_select?: boolean;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              theme?: 'outline' | 'filled_blue' | 'filled_black';
              size?: 'large' | 'medium' | 'small';
              shape?: 'rectangular' | 'pill' | 'circle' | 'square';
              text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
              width?: number;
              logo_alignment?: 'left' | 'center';
            }
          ) => void;
        };
      };
    };
  }
}

interface GooglePopupButtonProps {
  onSuccess?: () => void;
  onError?: (message: string) => void;
  text?: 'continue_with' | 'signin_with' | 'signup_with';
}

const GSI_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';

export const GooglePopupButton: React.FC<GooglePopupButtonProps> = ({
  onSuccess,
  onError,
  text = 'continue_with',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!clientId) return;

    let cancelled = false;

    const initGsi = () => {
      if (cancelled || !window.google?.accounts?.id || !containerRef.current) return;

      window.google.accounts.id.initialize({
        client_id: clientId,
        ux_mode: 'popup',
        auto_select: false,
        callback: async (response) => {
          if (!response.credential) {
            onError?.('Google sign-in was cancelled. Please try again.');
            return;
          }
          setIsVerifying(true);
          try {
            const res = await signIn('google-token', {
              credential: response.credential,
              redirect: false,
            });
            if (!res || res.error) {
              onError?.(
                res?.error && res.error !== 'CredentialsSignin'
                  ? res.error
                  : 'Google sign-in failed. Please try again.'
              );
              setIsVerifying(false);
              return;
            }
            onSuccess?.();
          } catch {
            onError?.('Network error during Google sign-in. Please try again.');
            setIsVerifying(false);
          }
        },
      });

      const parentWidth = Math.min(380, Math.max(240, containerRef.current.offsetWidth || 320));
      containerRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(containerRef.current, {
        theme: 'outline',
        size: 'large',
        shape: 'rectangular',
        text,
        width: parentWidth,
        logo_alignment: 'left',
      });
      setIsReady(true);
    };

    const existing = document.querySelector<HTMLScriptElement>(`script[src="${GSI_SCRIPT_SRC}"]`);
    if (existing && window.google?.accounts?.id) {
      initGsi();
    } else if (existing) {
      existing.addEventListener('load', initGsi, { once: true });
    } else {
      const script = document.createElement('script');
      script.src = GSI_SCRIPT_SRC;
      script.async = true;
      script.defer = true;
      script.addEventListener('load', initGsi, { once: true });
      document.head.appendChild(script);
    }

    return () => {
      cancelled = true;
    };
  }, [clientId, text, onSuccess, onError]);

  if (!clientId) return null;

  return (
    <div className="relative w-full min-h-[44px] flex items-center justify-center">
      <div
        ref={containerRef}
        className={`w-full flex justify-center transition-opacity ${
          isVerifying || !isReady ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      />
      {(isVerifying || !isReady) && (
        <div className="absolute inset-0 flex items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white text-xs font-bold text-gray-600">
          <Loader2 className="w-4 h-4 animate-spin text-[#183B2B]" />
          <span>{isVerifying ? 'Signing in with Google...' : 'Loading Google Sign-In...'}</span>
        </div>
      )}
    </div>
  );
};
