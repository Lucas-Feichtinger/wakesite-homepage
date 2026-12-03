import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider, Outlet } from "react-router-dom";
import "@fontsource/barlow/400.css";
import "@fontsource/barlow/500.css";
import "@fontsource/barlow/600.css";
import "@fontsource/barlow/700.css";
import "@fontsource/barlow-condensed/700.css";
import "@fontsource/barlow-condensed/800-italic.css";
import "@fontsource-variable/instrument-sans/wght.css";
import "./index.css";
import "./utils/i18n.tsx";
import { useTranslation } from "react-i18next";

import HomePage from "./pages/homepage/homepage";

import Header from "./layout/header";
import Footer from "./layout/footer";
import { AuthProvider } from "./pages/authentication/auth-context.tsx";
import LoginPage from "./pages/authentication/login-page.tsx";
import RegisterPage from "./pages/authentication/register-page.tsx";
import ForgotPasswordPage from "./pages/authentication/forgot-password-page.tsx";
import ResetPasswordPage from "./pages/authentication/reset-password-page.tsx";
import AccountPage from "./pages/account/account-page.tsx";
import BookingCalendarPage from "./pages/booking/calendar/booking-calendar-page";
import BookingDetailsPage from "./pages/booking/booking-details/booking-details-page";
import LiftRentalDetailsPage from "./pages/booking/lift-rental/lift-rental-details-page";
import VoucherBookingPage from "./pages/booking/direct/voucher-booking-page";
import PriorityBookingPage from "./pages/booking/direct/priority-booking-page";
import { Skeleton } from "./components/ui";
import { RequireAccess } from "./router/route-auth-provider";
import NotFoundPage from "./pages/error/not-found-page";
import ErrorPage from "./pages/error/error-page";

const AdminLayout = React.lazy(
   () => import("./pages/admin-dashboard/admin-layout"),
);
const AdminOverviewPage = React.lazy(
   () => import("./pages/admin-dashboard/admin-overview-page"),
);
const MediaLibraryPage = React.lazy(
   () => import("./pages/admin-dashboard/media-library/media-library-page"),
);
const PricesAdminPage = React.lazy(
   () => import("./pages/admin-dashboard/prices/prices-admin-page"),
);
const EventsAdminPage = React.lazy(
   () => import("./pages/admin-dashboard/events/events-admin-page"),
);
const UsersAdminPage = React.lazy(
   () => import("./pages/admin-dashboard/users/users-admin-page"),
);
const AdminCalendarPage = React.lazy(
   () => import("./pages/admin-dashboard/calendar/admin-calendar-page"),
);

function AccessDenied() {
   const { t } = useTranslation();
   return <div className="p-8">{t("accessDenied")}</div>;
}

// Dev-only palette preview. import.meta.env.DEV is false in production builds, so the
// route and its lazy chunk (including the fonts) are dropped and /styleguide hits "*".
const StyleguidePage = import.meta.env.DEV
   ? React.lazy(() => import("./pages/styleguide/styleguide-page"))
   : null;

const devRoutes = StyleguidePage
   ? [
        {
           path: "styleguide",
           errorElement: <ErrorPage />,
           element: (
              <React.Suspense fallback={null}>
                 <StyleguidePage />
              </React.Suspense>
           ),
        },
     ]
   : [];

export function Layout() {
   return (
      <>
         <Header />
         <main className="flex-1">
            <Outlet />
         </main>
         <Footer />
      </>
   );
}

const router = createBrowserRouter([
   {
      element: <Layout />,
      errorElement: <ErrorPage />,
      children: [
         { index: true, element: <HomePage /> },
         { path: "login", element: <LoginPage /> },
         { path: "register", element: <RegisterPage /> },
         { path: "forgot-password", element: <ForgotPasswordPage /> },
         { path: "reset-password", element: <ResetPasswordPage /> },
         {
            path: "account",
            element: <RequireAccess />,
            children: [{ index: true, element: <AccountPage /> }],
         },
         { path: "book/voucher", element: <VoucherBookingPage /> },
         { path: "book/prio/:priceId", element: <PriorityBookingPage /> },
         { path: "book/:sessionId", element: <BookingDetailsPage /> },
         { path: "booking-calendar", element: <BookingCalendarPage /> },
         {
            path: "booking-calendar/rental",
            element: <LiftRentalDetailsPage />,
         },
         {
            path: "unauthorized",
            element: <AccessDenied />,
         },
         { path: "*", element: <NotFoundPage /> },
      ],
   },
   {
      path: "admin",
      element: (
         <React.Suspense fallback={<Skeleton aria-busy="true" className="m-6 h-64" />}>
            <RequireAccess roles={["ADMIN"]} />
         </React.Suspense>
      ),
      children: [
         {
            element: <AdminLayout />,
            errorElement: <ErrorPage />,
            children: [
               { index: true, element: <AdminOverviewPage /> },
               { path: "media", element: <MediaLibraryPage /> },
               { path: "calendar", element: <AdminCalendarPage /> },
               { path: "prices", element: <PricesAdminPage /> },
               { path: "events", element: <EventsAdminPage /> },
               { path: "users", element: <UsersAdminPage /> },
            ],
         },
      ],
   },
   ...devRoutes,
]);

ReactDOM.createRoot(document.getElementById("root")!).render(
   <React.StrictMode>
      <AuthProvider>
         <RouterProvider router={router} />
      </AuthProvider>
   </React.StrictMode>,
);
