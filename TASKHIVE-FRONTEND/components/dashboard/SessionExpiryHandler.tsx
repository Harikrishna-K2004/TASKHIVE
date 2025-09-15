"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/context/AuthContext";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

export default function SessionExpiryHandler() {
  const [expired, setExpired] = useState(false);
  const { logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const checkSession = () => {
      const token = localStorage.getItem("jwt"); 
      if (!token) return setExpired(true);

      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        if (payload.exp * 1000 < Date.now()) {
          setExpired(true);
        }
      } catch {
        setExpired(true);
      }
    };

    checkSession();
    const interval = setInterval(checkSession, 60_000);
    return () => clearInterval(interval);
  }, []);

  const handleRelogin = () => {
    logout();
    router.push("/auth/login");
  };

  return (
    <Dialog open={expired}>
      <DialogContent className="sm:max-w-md text-center">
        <DialogHeader>
          <div className="flex justify-center mb-3">
            <AlertTriangle className="w-12 h-12 text-red-500" />
          </div>
          <DialogTitle className="text-lg font-semibold">
            Session Expired
          </DialogTitle>
          <DialogDescription className="text-gray-500">
            For security reasons, your session has ended. Please log in again to
            continue.
          </DialogDescription>
        </DialogHeader>
        <Button
          onClick={handleRelogin}
          className="w-full bg-black text-white"
        >
          Login Again
        </Button>
      </DialogContent>
    </Dialog>
  );
}
