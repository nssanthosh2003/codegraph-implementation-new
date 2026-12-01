import type React from "react";
import type { Metadata } from "next";
import { Inter, Roboto } from 'next/font/google';
import "../../styles/globals.css";
import "react-toastify/dist/ReactToastify.css";
import { I18nProvider } from "@/common/contexts/i18n-context";
import AuthProvider from "@/common/lib/AuthProvider";
import SessionRefreshGate from "@/common/lib/SessionRefreshGate";
import { PermissionsInitializer } from "@/common/components/PermissionsInitializer";
import { ToastContainer } from "react-toastify";
import { DynamicThemeProvider } from "@/common/contexts/DynamicThemeProvider";
import { AuditTrailProvider } from "@/common/contexts/AuditTrailProvider";
import { ToasterMessage } from "@/common/components/Toaster/ToasterMessage";
import { rootLayout, bodyLayout, mainContainer } from "./layout.css";

const roboto = Roboto({
  weight: ['300', '400', '500', '700'],
  subsets: ['latin'],
  variable: '--font-roboto',
  display: 'swap',
});

const inter = Inter({
  weight: ['300', '400', '500', '700'],
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: "Amadeus Nevio | Finnair",
  description: "Flight booking system",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${rootLayout} ${roboto.variable} ${inter.variable}`}>
      <body className={bodyLayout}>
        <AuthProvider>
          <PermissionsInitializer />
          <SessionRefreshGate>
             <AuditTrailProvider>
            <DynamicThemeProvider>
              <I18nProvider initialLocale="en">
                <div className={mainContainer}>{children}</div>
                <ToasterMessage />
                <ToastContainer
                  position="top-right"
                  autoClose={3000}
                  hideProgressBar={false}
                  newestOnTop={false}
                  closeOnClick
                  rtl={false}
                  pauseOnFocusLoss
                  draggable
                  pauseOnHover
                />
              </I18nProvider>
            </DynamicThemeProvider>
            </AuditTrailProvider>
          </SessionRefreshGate>
        </AuthProvider>
        
      </body>
    </html>
  );
}
