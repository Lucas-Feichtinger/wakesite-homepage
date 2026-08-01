import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider, Outlet } from "react-router-dom";
import "./index.css";
import "./utils/i18n.tsx";

import { CalendarDays } from "lucide-react";
import HomePage from "./pages/homepage/homepage";
import AdminLayout from "./pages/admin-dashboard/admin-layout";
import AdminOverviewPage from "./pages/admin-dashboard/admin-overview-page";
import AdminComingSoon from "./pages/admin-dashboard/admin-coming-soon";
import MediaLibraryPage from "./pages/admin-dashboard/media-library/media-library-page";
import PricesAdminPage from "./pages/admin-dashboard/prices/prices-admin-page";
import EventsAdminPage from "./pages/admin-dashboard/events/events-admin-page";
import UsersAdminPage from "./pages/admin-dashboard/users/users-admin-page";
import Header from "./layout/header";
import Footer from "./layout/footer";
import { AuthProvider } from "./pages/authentication/auth-context.tsx";
import LoginPage from "./pages/authentication/login-page.tsx";
import RegisterPage from "./pages/authentication/register-page.tsx";
import AccountPage from "./pages/account/account-page.tsx";
import BookingCalendarPage from "./pages/booking/calendar/booking-calendar-page";
import BookingDetailsPage from "./pages/booking/booking-details/booking-details-page";
import LiftRentalDetailsPage from "./pages/booking/lift-rental/lift-rental-details-page";
import DirectBookingPage from "./pages/booking/direct/direct-booking-page";
import VipTicketBookingPage from "./pages/booking/direct/vip-ticket-booking-page";
import CouponBookingPage from "./pages/booking/direct/coupon-booking-page";
import PriorityBookingPage from "./pages/booking/direct/priority-booking-page";
import { RequireAccess } from "./router/route-auth-provider";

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
      children: [
         { index: true, element: <HomePage /> },
         { path: "login", element: <LoginPage /> },
         { path: "register", element: <RegisterPage /> },
         {
            path: "account",
            element: <RequireAccess />,
            children: [{ index: true, element: <AccountPage /> }],
         },
         { path: "book/vip/:priceId", element: <VipTicketBookingPage /> },
         { path: "book/coupon/:priceId", element: <CouponBookingPage /> },
         { path: "book/direct/:priceId", element: <DirectBookingPage /> },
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
      ],
   },
   {
      path: "admin",
      element: <RequireAccess roles={["ADMIN"]} />,
      children: [
         {
            element: <AdminLayout />,
            children: [
               { index: true, element: <AdminOverviewPage /> },
               { path: "media", element: <MediaLibraryPage /> },
               {
                  path: "calendar",
                  element: (
                     <AdminComingSoon
                        title="Calendar"
                        description="Manage bookable timeslots."
                        icon={CalendarDays}
                     />
                  ),
               },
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
