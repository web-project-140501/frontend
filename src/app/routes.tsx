import type { RouteObject } from 'react-router'
import { AccountPage } from '@/features/account/AccountPage'
import { AdminPage } from '@/features/admin/AdminPage'
import { CartPage } from '@/features/cart/CartPage'
import { CheckoutPage } from '@/features/checkout/CheckoutPage'
import { HomePage } from '@/features/products/HomePage'
import { LoginPage } from '@/features/auth/LoginPage'
import { ProductListPage } from '@/features/products/ProductListPage'
import { ProductPage } from '@/features/products/ProductPage'
import { ReturnsPage } from '@/features/returns/ReturnsPage'
import { SellerPage } from '@/features/seller/SellerPage'
import { TicketsPage } from '@/features/tickets/TicketsPage'
import { AppLayout } from './AppLayout'
import { NotFoundPage } from './NotFoundPage'

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'products', element: <ProductListPage /> },
      { path: 'products/:productId', element: <ProductPage /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'cart', element: <CartPage /> },
      { path: 'checkout', element: <CheckoutPage /> },
      { path: 'account', element: <AccountPage /> },
      { path: 'returns', element: <ReturnsPage /> },
      { path: 'tickets', element: <TicketsPage /> },
      { path: 'seller', element: <SellerPage /> },
      { path: 'admin', element: <AdminPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
