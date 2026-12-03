import { useEffect, useRef, useState } from "react";
import {
   Menu,
   X,
   ChevronDown,
   User,
   LogOut,
   ArrowRight,
   LayoutDashboard,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../pages/authentication/auth-context";
import { useTranslation } from "react-i18next";
import { HashLink } from "react-router-hash-link";
import { Button, Container, Logo } from "../components/ui";
import { cn } from "../utils/cn";
import { accountApi } from "../pages/account/account-api";
import { languageOptions } from "./language-options";
import { useChangeLanguage } from "../utils/use-change-language";

const NAV_LINKS_KEYS = [
   { key: "header.about", href: "/#about" },
   { key: "header.learn", href: "/#learn" },
   { key: "header.gallery", href: "/#gallery" },
   { key: "header.sessions", href: "/#sessions" },
   { key: "header.findUs", href: "/#find-us" },
   { key: "header.stories", href: "/#stories" },
];

type LanguageSwitcherProps = {
   current: string;
   onChange: (code: string) => void;
   className?: string;
};

function LanguageSwitcher({
   current,
   onChange,
   className,
}: LanguageSwitcherProps) {
   return (
      <div
         className={cn(
            "inline-flex items-center rounded-full border border-border overflow-hidden shrink-0",
            className,
         )}
      >
         {languageOptions.map(({ code }) => {
            const active = current.startsWith(code);
            return (
               <button
                  key={code}
                  type="button"
                  onClick={() => onChange(code)}
                  aria-pressed={active}
                  className={`px-2.5 py-1.5 text-xs font-bold uppercase tracking-wide transition-colors ${
                     active
                        ? "bg-primary text-white"
                        : "text-muted-foreground hover:text-foreground"
                  }`}
               >
                  {code}
               </button>
            );
         })}
      </div>
   );
}

export default function Header() {
   const [menuOpen, setMenuOpen] = useState(false);
   const [userMenuOpen, setUserMenuOpen] = useState(false);
   const [displayName, setDisplayName] = useState<string | null>(null);
   const { pathname } = useLocation();
   const navigate = useNavigate();
   const { user, logout } = useAuth();

   const { t, i18n } = useTranslation();
   const handleLanguageChange = useChangeLanguage();

   const isBooking = pathname.startsWith("/book");
   const isLogin = pathname === "/login";
   const isAccount = pathname === "/account";
   const isSubPage = isBooking || isLogin || isAccount;
   const menuRef = useRef<HTMLDivElement>(null);

   useEffect(() => {
      function handleClickOutside(event: MouseEvent) {
         if (
            menuRef.current &&
            !menuRef.current.contains(event.target as Node)
         ) {
            setUserMenuOpen(false);
         }
      }

      document.addEventListener("mousedown", handleClickOutside);

      return () => {
         document.removeEventListener("mousedown", handleClickOutside);
      };
   }, []);

   useEffect(() => {
      if (!user) return;

      let active = true;

      accountApi
         .get()
         .then((account) => {
            if (!active) return;
            setDisplayName(
               account.firstName && account.lastName
                  ? `${account.firstName} ${account.lastName.charAt(0).toUpperCase()}.`
                  : null,
            );
         })
         .catch(() => {
            if (active) setDisplayName(null);
         });

      return () => {
         active = false;
      };
   }, [user]);

   const userLabel = displayName ?? user?.email ?? "";

   function handleBookNow() {
      navigate("/booking-calendar");
   }

   function handleLogout() {
      logout();
      setUserMenuOpen(false);
      navigate("/");
   }

   return (
      <div className="sticky top-0 z-50">
         <nav className="  bg-white/90 backdrop-blur-md border-b border-border">
            <Container className="h-16 flex items-center justify-between gap-4">
               {/* Logo */}
               <Link to="/" className="group shrink-0">
                  <Logo
                     iconClassName="size-6 transition-transform group-hover:scale-110"
                     textClassName="text-2xl text-primary "
                  />
               </Link>

               {/* Desktop nav starts at lg: nav, language switch, login and Book button don't fit at md. */}
               <ul className="hidden lg:flex justify-center gap-6 text-sm font-semibold text-foreground/70 flex-1">
                  {NAV_LINKS_KEYS.map(({ key, href }) => (
                     <li key={key}>
                        <HashLink
                           to={`${href}`}
                           className="hover:text-primary transition-colors whitespace-nowrap"
                        >
                           {t(key)}
                        </HashLink>
                     </li>
                  ))}
               </ul>

               {/* Right side: user/login + book */}
               <div className="hidden lg:flex items-center gap-3 shrink-0">
                  <LanguageSwitcher
                     current={i18n.language}
                     onChange={handleLanguageChange}
                  />

                  {/* User menu or sign-in */}
                  {user ? (
                     <div ref={menuRef} className="relative">
                        <button
                           onClick={() => setUserMenuOpen(!userMenuOpen)}
                           className="flex items-center gap-2 bg-secondary border border-border rounded-full px-5 py-2.5 text-sm font-semibold text-foreground hover:border-primary/40 transition-colors"
                        >
                           <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                              <span className="text-white text-[10px] font-black">
                                 {userLabel.charAt(0).toUpperCase()}
                              </span>
                           </div>
                           {userLabel}
                           <ChevronDown
                              className={cn(
                                 "w-3.5 h-3.5 text-muted-foreground transition-transform",
                                 userMenuOpen && "rotate-180",
                              )}
                           />
                        </button>
                        {userMenuOpen && (
                           <div className="absolute right-0 top-full mt-2 w-44 bg-white border border-border rounded-xl shadow-lg overflow-hidden z-50">
                              <Link
                                 to="/account"
                                 onClick={() => setUserMenuOpen(false)}
                                 className="flex items-center gap-2.5 px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-secondary transition-colors"
                              >
                                 <User className="w-4 h-4 text-muted-foreground" />{" "}
                                 {t("header.account")}
                              </Link>
                              {user.roles.includes("ADMIN") && (
                                 <Link
                                    to="/admin"
                                    onClick={() => setUserMenuOpen(false)}
                                    className="flex items-center gap-2.5 px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-secondary transition-colors"
                                 >
                                    <LayoutDashboard className="w-4 h-4 text-muted-foreground" />{" "}
                                    {t("header.adminPanel")}
                                 </Link>
                              )}
                              <button
                                 onClick={handleLogout}
                                 className="w-full flex items-center gap-2.5 px-5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors"
                              >
                                 <LogOut className="w-4 h-4" />{" "}
                                 {t("header.logout")}
                              </button>
                           </div>
                        )}
                     </div>
                  ) : (
                     <Link
                        to="/login"
                        className="text-sm font-semibold text-foreground/70 hover:text-primary transition-colors whitespace-nowrap"
                     >
                        {t("header.login")}
                     </Link>
                  )}

                  {/* Book now */}
                  <Button
                     onClick={handleBookNow}
                     className="text-sm px-5 py-2.5"
                  >
                     {t("header.bookNow")} <ArrowRight className="w-4 h-4" />
                  </Button>
               </div>

               {/* Mobile toggle */}
               <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="lg:hidden p-2 text-primary"
                  aria-label={t("header.toggleMenu")}
                  aria-expanded={menuOpen}
                  aria-controls="mobile-menu"
               >
                  {menuOpen ? (
                     <X className="w-6 h-6" />
                  ) : (
                     <Menu className="w-6 h-6" />
                  )}
               </button>
            </Container>

            {/* Mobile menu */}
            {menuOpen && (
               <div id="mobile-menu" className="lg:hidden bg-white border-t border-border px-5 py-4 flex flex-col gap-3">
                  {isSubPage ? (
                     <Link
                        to="/"
                        className="text-base font-semibold text-foreground/80 hover:text-primary"
                        onClick={() => setMenuOpen(false)}
                     >
                        {t("header.backHome")}
                     </Link>
                  ) : (
                     NAV_LINKS_KEYS.map(({ key, href }) => (
                        <HashLink
                           key={key}
                           to={href}
                           className="text-base font-semibold text-foreground/80 hover:text-primary"
                           onClick={() => setMenuOpen(false)}
                        >
                           {t(key)}
                        </HashLink>
                     ))
                  )}

                  {user ? (
                     <>
                        <Link
                           to="/account"
                           className="flex items-center gap-2 text-base font-semibold text-foreground/80 hover:text-primary"
                           onClick={() => setMenuOpen(false)}
                        >
                           <User className="w-4 h-4" /> {userLabel}
                        </Link>
                        {user.roles.includes("ADMIN") && (
                           <Link
                              to="/admin"
                              className="flex items-center gap-2 text-base font-semibold text-foreground/80 hover:text-primary"
                              onClick={() => setMenuOpen(false)}
                           >
                              <LayoutDashboard className="w-4 h-4" /> {t("header.adminPanel")}
                              Panel
                           </Link>
                        )}
                        <button
                           onClick={() => {
                              handleLogout();
                              setMenuOpen(false);
                           }}
                           className="flex items-center gap-2 text-base font-semibold text-red-600 hover:text-red-700 text-left"
                        >
                           <LogOut className="w-4 h-4" /> {t("header.logout")}
                        </button>
                     </>
                  ) : (
                     <Link
                        to="/login"
                        className="text-base font-semibold text-foreground/80 hover:text-primary"
                        onClick={() => setMenuOpen(false)}
                     >
                        {t("header.login")}
                     </Link>
                  )}

                  <LanguageSwitcher
                     current={i18n.language}
                     onChange={handleLanguageChange}
                     className="self-start"
                  />

                  <Button
                     onClick={() => {
                        handleBookNow();
                        setMenuOpen(false);
                     }}
                     className="px-5 py-3 mt-1"
                  >
                     {t("header.bookNow")} <ArrowRight className="w-4 h-4" />
                  </Button>
               </div>
            )}
         </nav>
      </div>
   );
}
