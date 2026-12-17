import React, { useEffect, useRef } from "react";
import { Toaster, toast } from "sonner";
import { useApp } from "../../context/AppContext";
import { useTheme } from "../../context/ThemeContext";

export function Toast() {
  const { notificationToast } = useApp();
  const { resolvedTheme } = useTheme();
  const lastShownIdRef = useRef(null);

  useEffect(() => {
    if (!notificationToast?.message) return;
    if (notificationToast.id && lastShownIdRef.current === notificationToast.id) {
      return;
    }
    lastShownIdRef.current = notificationToast.id || notificationToast.message;

    const type = notificationToast.type || "success";
    if (type === "error") {
      toast.error(notificationToast.message);
    } else if (type === "info") {
      toast.info(notificationToast.message);
    } else if (type === "warning") {
      toast.warning(notificationToast.message);
    } else {
      toast.success(notificationToast.message);
    }
  }, [notificationToast]);

  return (
    <Toaster
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      position="top-right"
      richColors
      closeButton
      toastOptions={{
        style: {
          fontFamily: "'Inter', sans-serif",
          borderRadius: "8px",
        },
      }}
    />
  );
}
