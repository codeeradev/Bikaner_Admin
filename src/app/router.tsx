import { FranchiseStockRequestsPage } from "@/pages/FranchiseStockRequestsPage";
import { AlertContainer } from "@/components/AlertContainer";
import { MainLayout } from "@/layouts/MainLayout";
import { BannersPage } from "@/pages/BannersPage";
import { PackagingManagementPage } from "@/pages/PackagingManagementPage";
import { BulkOrdersPage } from "@/pages/BulkOrdersPage";
import { CategoriesPage } from "@/pages/CategoriesPage";
import { CitiesPage } from "@/pages/CitiesPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { OfferManagementPage } from "@/pages/OfferManagementPage";
import { FranchiseDetailPage } from "@/pages/FranchiseDetailPage";
import { LoginPage } from "@/pages/LoginPage";
import { LegalPage } from "@/pages/LegalPage";
import { NormalOrdersPage } from "@/pages/NormalOrdersPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { OrdersPage } from "@/pages/OrdersPage";
import { ProductsPage } from "@/pages/ProductsPage";
import { ProfilePage } from "@/pages/ProfilePage";
import { RegisteredFranchisePage } from "@/pages/RegisteredFranchisePage";
import { RolesPage } from "@/pages/RolesPage";
import { SellerApprovalsPage } from "@/pages/SellerApprovalsPage";
import { SettingsPage } from "@/pages/SettingsPage";
import { ThemePage } from "@/pages/ThemePage";
import { UnauthorizedPage } from "@/pages/UnauthorizedPage";
import { UsersPage } from "@/pages/UsersPage";
import { WalletPage } from "@/pages/WalletPage";
import { ZonesPage } from "@/pages/ZonesPage";
import {
  Navigate,
  Outlet,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { ProtectedRoute } from "./ProtectedRoute";

const rootRoute = createRootRoute({
  component: () => (
    <>
      <AlertContainer />
      <Outlet />
    </>
  ),
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/login",
  component: LoginPage,
});

// Public legal routes intentionally sit outside the authenticated application layout.
const privacyPolicyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/privacy-policy",
  component: () => <LegalPage type="privacy" />,
});

const termsAndConditionsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/terms-and-conditions",
  component: () => <LegalPage type="terms" />,
});

const appRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "app",
  component: MainLayout,
});

const protectedRoute = createRoute({
  getParentRoute: () => appRoute,
  id: "protected",
  component: ProtectedRoute,
});

const indexRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/",
  component: () => <Navigate to="/dashboard" />,
});

const dashboardRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/dashboard",
  component: DashboardPage,
});

const categoriesRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/categories",
  component: CategoriesPage,
});

const citiesRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/cities",
  component: CitiesPage,
});

const zonesRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/zones",
  component: ZonesPage,
});

const productsRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/products",
  component: ProductsPage,
});

const packagingRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/packaging",
  component: PackagingManagementPage,
});

const bannersRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/banners",
  component: BannersPage,
});

const rolesRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/roles",
  component: RolesPage,
});

const themeRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/theme",
  component: ThemePage,
});

const profileRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/profile",
  component: ProfilePage,
});

const settingsRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/settings",
  component: SettingsPage,
});

const offersRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/offers",
  component: OfferManagementPage,
});

const ordersRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/orders",
  component: OrdersPage,
});

const normalOrdersRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/orders/normal",
  component: NormalOrdersPage,
});

const bulkOrdersRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/orders/bulk",
  component: BulkOrdersPage,
});

const sellerApprovalsRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/approvals/sellers",
  component: SellerApprovalsPage,
});

const registeredFranchiseRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/franchise/registered",
  component: RegisteredFranchisePage,
});

const franchiseStockRequestsRoute = createRoute({ getParentRoute: () => protectedRoute, path: "/franchise/stock-requests", component: FranchiseStockRequestsPage });

const franchiseDetailRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/franchise/$slug",
  component: FranchiseDetailPage,
});

const walletRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/wallet",
  component: WalletPage,
});

const usersRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/users",
  component: UsersPage,
});

const unauthorizedRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/unauthorized",
  component: UnauthorizedPage,
});

const notFoundRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "$",
  component: NotFoundPage,
});

const routeTree = rootRoute.addChildren([
  loginRoute,
  privacyPolicyRoute,
  termsAndConditionsRoute,
  unauthorizedRoute,
  notFoundRoute,
  appRoute.addChildren([
    protectedRoute.addChildren([
      indexRoute,
      dashboardRoute,
      categoriesRoute,
      citiesRoute,
      zonesRoute,
      productsRoute,
      packagingRoute,
      bannersRoute,
      ordersRoute,
      normalOrdersRoute,
      bulkOrdersRoute,
      sellerApprovalsRoute,
      registeredFranchiseRoute,
      franchiseStockRequestsRoute,
      franchiseDetailRoute,
      walletRoute,
      usersRoute,
      rolesRoute,
      themeRoute,
      profileRoute,
      settingsRoute,
      offersRoute,
    ]),
  ]),
]);

export const router = createRouter({
  routeTree,
  defaultPreload: "intent",
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
