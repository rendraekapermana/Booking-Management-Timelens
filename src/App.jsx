import { lazy, Suspense, useState, useEffect } from "react";
import { bookingService, fetchBookings } from "./services/bookingService";
import { supabase } from "./lib/supabase.js"; // Pastikan import supabase
import Sidebar from "./components/Sidebar.jsx";
import Header from "./components/Header.jsx";
import Toast from "./components/Toast.jsx";

import LoginPage from "./pages/LoginPage.jsx";
import { syncBookingToGoogleCalendar } from "./services/calendarSync.js";
import { SpeedInsights } from "@vercel/speed-insights/react";

const NewBookingModal = lazy(() => import("./components/NewBookingModal.jsx"));
const DashboardPage = lazy(() => import("./pages/DashboardPage.jsx"));
const CalendarPage = lazy(() => import("./pages/CalendarPage.jsx"));
const IncomingOrdersPage = lazy(
  () => import("./pages/IncomingOrdersPage.jsx"),
);
const BookingDetailPage = lazy(() => import("./pages/BookingDetailPage.jsx"));
const ExpensesPage = lazy(() => import("./pages/ExpensesPage.jsx"));
const AddExpensePage = lazy(() => import("./pages/AddExpensePage.jsx"));
const ReportsPage = lazy(() => import("./pages/ReportsPage.jsx"));
const InvoiceSettingsPage = lazy(
  () => import("./pages/InvoiceSettingsPage.jsx"),
);
const InvoicePreviewPage = lazy(
  () => import("./pages/InvoicePreviewPage.jsx"),
);
const PublicBookingPage = lazy(() => import("./pages/PublicBookingPage.jsx"));
const IntegrationsPage = lazy(() => import("./pages/IntegrationsPage.jsx"));

const isPublicBookingHash = (hash = window.location.hash) =>
  hash === "#book/main-atelier" || hash === "#public-booking";

function PageLoading() {
  return (
    <div
      role="status"
      className="flex min-h-48 items-center justify-center text-sm text-[#655a54]"
    >
      Memuat halaman...
    </div>
  );
}

export default function App() {
  // --- STATE OTENTIKASI & USER ---
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null); // Menyimpan data user yang login

  const [currentView, setCurrentView] = useState(() =>
    isPublicBookingHash() ? "public-booking" : "login",
  );
  const [bookings, setBookings] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [expenseToEdit, setExpenseToEdit] = useState(null);
  const [expenseBooking, setExpenseBooking] = useState(null);
  const [isNewBookingModalOpen, setIsNewBookingModalOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // --- CEK SESI SUPABASE ---
  useEffect(() => {
    // Fungsi khusus untuk mengambil profil dari database saat refresh
    const fetchUserProfile = async (session) => {
      if (!session) return;

      const { data: profileData, error } = await supabase
        .from("profiles")
        .select("fullname, phone")
        .eq("id", session.user.id)
        .maybeSingle();

      if (error) console.warn("Gagal load profil saat refresh:", error);

      const userName =
        profileData?.fullname ||
        session.user.user_metadata?.full_name ||
        session.user.email.split("@")[0];

      setCurrentUser({
        name: userName,
        email: session.user.email,
        phone: profileData?.phone || "",
        role: "Studio Owner",
      });
    };

    // 1. Cek sesi saat aplikasi pertama kali dimuat (atau saat di-refresh)
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setIsAuthenticated(true);
        fetchUserProfile(session); // Panggil fungsi ambil data database

        // Jika sedang di halaman login, arahkan ke dashboard
        if (
          window.location.hash.replace("#", "") === "login" ||
          !window.location.hash
        ) {
          setCurrentView("dashboard");
        }
      }
    });

    // 2. Pantau perubahan status login/logout (Realtime)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        setIsAuthenticated(true);
        fetchUserProfile(session); // Panggil fungsi ambil data database
      } else {
        setIsAuthenticated(false);
        setCurrentUser(null);
        setBookings([]);
        if (!isPublicBookingHash()) {
          setCurrentView("login");
        }
      }
    });

    return () => subscription.unsubscribe();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!isAuthenticated) return undefined;

    let isCurrentRequest = true;
    const loadData = async () => {
      const data = await fetchBookings();
      if (isCurrentRequest && data) setBookings(data);
    };

    loadData();
    return () => {
      isCurrentRequest = false;
    };
  }, [isAuthenticated]);

  // --- ROUTING ---
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace("#", "");
      if (isPublicBookingHash()) {
        setCurrentView("public-booking");
      } else if (hash === "login") {
        setCurrentView("login");
      } else if (hash === "booking-forms" || hash === "edit-booking-form") {
        setCurrentView("dashboard");
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}${window.location.search}#dashboard`,
        );
      } else if (
        hash &&
        [
          "dashboard",
          "calendar",
          "incoming-orders",
          "booking-detail",
          "expenses",
          "add-expense",
          "reports",
          "invoice-settings",
          "invoice-preview",
          "integrations",
        ].includes(hash)
      ) {
        setCurrentView(hash);
      }
    };

    window.addEventListener("hashchange", handleHashChange);
    handleHashChange();
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const navigate = (viewId, param = null) => {
    setIsSidebarOpen(false);
    setCurrentView(viewId);
    if (viewId === "add-expense") {
      setExpenseBooking(
        param && typeof param === "object" ? param : null,
      );
      if (param && typeof param === "object") setExpenseToEdit(null);
    } else {
      setExpenseBooking(null);
      if (viewId === "expenses") setExpenseToEdit(null);
    }
    if (param) {
      if (typeof param === "object") {
        setSelectedBooking(param);
      } else {
        const found = bookings.find((b) => b.id === param);
        if (found) setSelectedBooking(found);
      }
    }
    window.location.hash = viewId;
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  const handleAddBooking = async (newBooking) => {
    try {
      const savedBookings = await bookingService.create(newBooking);
      setBookings([savedBookings, ...bookings]);
      setSelectedBooking(savedBookings);
      setIsNewBookingModalOpen(false);
      showToast(
        `New booking "${newBooking.eventName}" confirmed and scheduled.`,
      );

      const rawStatus =
        savedBookings.status || newBooking.status || "KOSONG/TIDAK ADA STATUS";
      const currentStatus = rawStatus.toLowerCase();

      if (currentStatus === "confirmed" || currentStatus === "fully paid") {
        const syncResult = await syncBookingToGoogleCalendar(savedBookings);
        if (syncResult.error) {
          showToast(
            `Booking tersimpan, tetapi sinkronisasi Google Calendar gagal: ${syncResult.error}`,
            "error",
          );
        } else if (syncResult.migrationFailures > 0) {
          showToast(
            "Booking tersimpan, tetapi sebagian akun Google lama perlu dihubungkan ulang.",
            "error",
          );
        } else if (syncResult.failedCount > 0) {
          showToast(
            `Booking tersimpan, tetapi sinkronisasi gagal untuk ${syncResult.failedCount} akun Google.`,
            "error",
          );
        }
      }
    } catch (error) {
      console.error("Gagal menyimpan booking:", error);
      showToast("Gagal menyimpan booking ke database.", "error");
    }
  };

  const handleUpdateBooking = (updated) => {
    setBookings(bookings.map((b) => (b.id === updated.id ? updated : b)));
    setSelectedBooking(updated);
  };

  // 1. PUBLIC FORM DIPERBOLEHKAN (TIDAK TERKUNCI)
  if (currentView === "public-booking") {
    return (
      <>
        <Suspense fallback={<PageLoading />}>
          <PublicBookingPage onShowToast={showToast} />
        </Suspense>
        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}
        <SpeedInsights />
      </>
    );
  }

  // 2. KUNCI SELURUH HALAMAN LAIN JIKA BELUM LOGIN (Proteksi Rute)
  if (!isAuthenticated || currentView === "login") {
    return (
      <>
        <LoginPage
          onLoginSuccess={(userData) => {
            setIsAuthenticated(true);
            setCurrentUser(userData);
            navigate("dashboard");
            showToast(`Welcome back, ${userData.name}.`);
          }}
        />
        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}
        <SpeedInsights />
      </>
    );
  }

  // 3. MAIN DASHBOARD (HANYA BISA DIAKSES JIKA SUDAH LOGIN)
  return (
    <div className="min-h-screen min-w-0 bg-[#fcf9f4] text-[#1c1c19] flex print:bg-white">
      {isSidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-[#090100]/40 lg:hidden"
        />
      )}
      <div className="print:hidden">
        <Sidebar
          currentView={currentView}
          onNavigate={navigate}
          user={currentUser} // Lempar data user ke Sidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          onLogout={async () => {
            await supabase.auth.signOut(); // Sign out dari Supabase
            setIsAuthenticated(false);
            setCurrentUser(null);
            setIsSidebarOpen(false);
            navigate("login");
            showToast("Signed out of Timelens.");
          }}
        />
      </div>

      <div className="min-w-0 w-full lg:pl-72 print:pl-0 min-h-screen flex flex-col flex-1 bg-[#fcf9f4] print:bg-white">
        <div className="print:hidden">
          <Header
            currentView={currentView}
            onNavigate={navigate}
            onToggleSidebar={() => setIsSidebarOpen((open) => !open)}
            isSidebarOpen={isSidebarOpen}
            onOpenNewBooking={() => setIsNewBookingModalOpen(true)}
          />
        </div>

        <Suspense fallback={<PageLoading />}>
          <main className="relative min-w-0 pt-16 print:pt-0 flex-1 w-full px-4 sm:px-6 lg:px-8 print:px-0 pb-12 print:pb-0">
            {currentView === "dashboard" && (
              <DashboardPage
                bookings={bookings}
                onNavigate={navigate}
                onSelectBooking={(b) => setSelectedBooking(b)}
                onSelectOrder={() => navigate("incoming-orders")}
              />
            )}

            {currentView === "calendar" && (
              <CalendarPage
                bookings={bookings}
                onNavigate={navigate}
                onSelectBooking={(b) => setSelectedBooking(b)}
                onShowToast={showToast}
              />
            )}

            {currentView === "incoming-orders" && (
              <IncomingOrdersPage
                onNavigate={navigate}
                onShowToast={showToast}
              />
            )}

            {currentView === "booking-detail" && (
              <BookingDetailPage
                booking={selectedBooking || bookings[0] || {}}
                onNavigate={navigate}
                onUpdateBooking={handleUpdateBooking}
                onShowToast={showToast}
              />
            )}

            {currentView === "expenses" && (
              <ExpensesPage
                onNavigate={navigate}
                onEditExpense={(item) => setExpenseToEdit(item)}
                onShowToast={showToast}
              />
            )}

            {currentView === "add-expense" && (
              <AddExpensePage
                onNavigate={navigate}
                expenseToEdit={expenseToEdit}
                bookingForExpense={expenseBooking}
                onShowToast={showToast}
              />
            )}

            {currentView === "reports" && (
              <ReportsPage onShowToast={showToast} />
            )}

            {currentView === "integrations" && (
              <IntegrationsPage onShowToast={showToast} />
            )}

            {currentView === "invoice-settings" && (
              <InvoiceSettingsPage
                onNavigate={navigate}
                onShowToast={showToast}
              />
            )}

            {currentView === "invoice-preview" && (
              <InvoicePreviewPage
                booking={selectedBooking}
                onNavigate={navigate}
                onShowToast={showToast}
              />
            )}
          </main>
        </Suspense>
      </div>

      {isNewBookingModalOpen && (
        <Suspense fallback={null}>
          <NewBookingModal
            isOpen={isNewBookingModalOpen}
            onClose={() => setIsNewBookingModalOpen(false)}
            onAddBooking={handleAddBooking}
          />
        </Suspense>
      )}

      <div className="print:hidden">
        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}
      </div>
      <SpeedInsights />
    </div>
  );
}
