import type { FirebaseClientConfig } from "@thefadedboi/photograph";

export const firebaseClient: FirebaseClientConfig | null = process.env.NEXT_PUBLIC_FIREBASE_API_KEY
  ? {
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "",
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "",
      appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "",
    }
  : null;

export const appCheckKey = process.env.NEXT_PUBLIC_FIREBASE_APPCHECK_KEY || null;
