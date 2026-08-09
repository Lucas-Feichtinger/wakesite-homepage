import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider, Outlet } from "react-router-dom";
import "./index.css";
import "./utils/i18n.tsx";

import HomePage from "./pages/homepage/homepage";
import AdminLayout from "./pages/admin-dashboard/admin-layout";
import AdminOverviewPage from "./pages/admin-dashboard/admin-overview-page";
import MediaLibraryPage from "./pages/admin-dashboard/media-library/media-library-page";
import PricesAdminPage from "./pages/admin-dashboard/prices/prices-admin-page";
import EventsAdminPage from "./pages/admin-dashboard/events/events-admin-page";
import UsersAdminPage from "./pages/admin-dashboard/users/users-admin-page";
import AdminCalendarPage from "./pages/admin-dashboard/calendar/admin-calendar-page";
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
import { RequireAccess } from "./router/route-auth-provider";
import NotFoundPage from "./pages/error/not-found-page";
import ErrorPage from "./pages/error/error-page";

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
            element: <div className="p-8">Access denied</div>,
         },
         { path: "*", element: <NotFoundPage /> },
      ],
   },
   {
      path: "admin",
      element: <RequireAccess roles={["ADMIN"]} />,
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
]);

ReactDOM.createRoot(document.getElementById("root")!).render(
   <React.StrictMode>
      <AuthProvider>
         <RouterProvider router={router} />
      </AuthProvider>
   </React.StrictMode>,
);
