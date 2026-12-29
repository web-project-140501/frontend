import type { RouteObject } from 'react-router'
import { AccountPage } from '@/features/account/AccountPage'
import { AddressesPage } from '@/features/account/AddressesPage'
import { NotificationsPage } from '@/features/account/NotificationsPage'
import { OrderPage } from '@/features/account/OrderPage'
import { OrdersPage } from '@/features/account/OrdersPage'
import { WishlistPage } from '@/features/account/WishlistPage'
import { AdminApplicationsPage } from '@/features/admin/AdminApplicationsPage'
import { AdminCampaignsPage } from '@/features/admin/AdminCampaignsPage'
import { AdminCategoriesPage } from '@/features/admin/AdminCategoriesPage'
import { AdminDiscountsPage } from '@/features/admin/AdminDiscountsPage'
import { AdminHistoryPage } from '@/features/admin/AdminHistoryPage'
import { AdminPage } from '@/features/admin/AdminPage'
import { AdminReportsPage } from '@/features/admin/AdminReportsPage'
import { AdminTicketsPage } from '@/features/admin/AdminTicketsPage'
import { AdminUsersPage } from '@/features/admin/AdminUsersPage'
import { ForgotPasswordPage } from '@/features/auth/ForgotPasswordPage'
import { LoginPage } from '@/features/auth/LoginPage'
import { RegisterPage } from '@/features/auth/RegisterPage'
import { RequireUser } from '@/features/auth/components/RequireUser'
import { CartPage } from '@/features/cart/CartPage'
import { CheckoutPage } from '@/features/checkout/CheckoutPage'
import { OrderCompletePage } from '@/features/checkout/OrderCompletePage'
import { ComparePage } from '@/features/products/ComparePage'
import { HomePage } from '@/features/products/HomePage'
import { ProductListPage } from '@/features/products/ProductListPage'
import { ProductPage } from '@/features/products/ProductPage'
import { ShowcasePage } from '@/features/products/ShowcasePage'
import { NewReturnPage } from '@/features/returns/NewReturnPage'
import { ReturnsPage } from '@/features/returns/ReturnsPage'
import { SellerApplicationPage } from '@/features/seller/SellerApplicationPage'
import { SellerOrdersPage } from '@/features/seller/SellerOrdersPage'
import { SellerPage } from '@/features/seller/SellerPage'
import { SellerProductFormPage } from '@/features/seller/SellerProductFormPage'
import { SellerProductsPage } from '@/features/seller/SellerProductsPage'
import { SellerQuestionsPage } from '@/features/seller/SellerQuestionsPage'
import { SellerReturnsPage } from '@/features/seller/SellerReturnsPage'
import { TicketPage } from '@/features/tickets/TicketPage'
import { TicketsPage } from '@/features/tickets/TicketsPage'
import { AppLayout } from './AppLayout'
import { NotFoundPage } from './NotFoundPage'

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <AppLayout />,
    children: [
      // Shop
      { index: true, element: <HomePage /> },
      { path: 'products', element: <ProductListPage /> },
      { path: 'products/:productId', element: <ProductPage /> },
      { path: 'showcase', element: <ShowcasePage /> },
      { path: 'compare', element: <ComparePage /> },
      { path: 'cart', element: <CartPage /> },

      // Sign in
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      { path: 'forgot-password', element: <ForgotPasswordPage /> },

      // Any signed-in user
      {
        element: <RequireUser />,
        children: [
          { path: 'checkout', element: <CheckoutPage /> },
          { path: 'checkout/complete/:orderId', element: <OrderCompletePage /> },
          { path: 'account', element: <AccountPage /> },
          { path: 'account/addresses', element: <AddressesPage /> },
          { path: 'account/orders', element: <OrdersPage /> },
          { path: 'account/orders/:orderId', element: <OrderPage /> },
          { path: 'account/wishlist', element: <WishlistPage /> },
          { path: 'account/notifications', element: <NotificationsPage /> },
          { path: 'returns', element: <ReturnsPage /> },
          { path: 'returns/new', element: <NewReturnPage /> },
          { path: 'tickets', element: <TicketsPage /> },
          { path: 'tickets/:ticketId', element: <TicketPage /> },
          { path: 'seller-application', element: <SellerApplicationPage /> },
        ],
      },

      // Seller only
      {
        element: <RequireUser role="seller" />,
        children: [
          { path: 'seller', element: <SellerPage /> },
          { path: 'seller/products', element: <SellerProductsPage /> },
          { path: 'seller/products/new', element: <SellerProductFormPage /> },
          { path: 'seller/orders', element: <SellerOrdersPage /> },
          { path: 'seller/returns', element: <SellerReturnsPage /> },
          { path: 'seller/questions', element: <SellerQuestionsPage /> },
          { path: 'seller/products/:productId', element: <SellerProductFormPage /> },
        ],
      },

      // Admin only
      {
        element: <RequireUser role="admin" />,
        children: [
          { path: 'admin', element: <AdminPage /> },
          { path: 'admin/users', element: <AdminUsersPage /> },
          { path: 'admin/categories', element: <AdminCategoriesPage /> },
          { path: 'admin/reports', element: <AdminReportsPage /> },
          { path: 'admin/applications', element: <AdminApplicationsPage /> },
          { path: 'admin/discounts', element: <AdminDiscountsPage /> },
          { path: 'admin/campaigns', element: <AdminCampaignsPage /> },
          { path: 'admin/tickets', element: <AdminTicketsPage /> },
          { path: 'admin/history', element: <AdminHistoryPage /> },
        ],
      },

      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
