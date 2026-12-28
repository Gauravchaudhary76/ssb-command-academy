"use client";

import React from "react";
import { AuthGate } from "./AuthGate";

export function PageAuthGate() {
  return <AuthGate onAuthenticated={() => window.location.reload()} />;
}
