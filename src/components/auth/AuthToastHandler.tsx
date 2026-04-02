"use client";

import { useEffect } from "react";

import { useRouter, useSearchParams } from "next/navigation";

import { toast } from "sonner";

export default function AuthToastHandler() {
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const error = searchParams.get("error");

    if (error === "already_logged_in") {
      // Show the toast notification
      toast.error("You are already logged in.", {
        description: "You have been redirected to your dashboard.",
        duration: 4000,
      });

      // Clear the query parameter from the URL without reloading the page
      const params = new URLSearchParams(searchParams.toString());
      params.delete("error");
      
      const newUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ""}`;
      router.replace(newUrl);
    }
  }, [searchParams, router]);

  return null;
}
