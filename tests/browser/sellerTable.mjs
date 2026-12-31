// On /seller/products with sample data at phone widths:
// (await import('/tests/browser/sellerTable.mjs')).default()
export default function checkSellerTable() {
  const region = document.querySelector('[role="region"][aria-label="کالاهای فروشنده"]')
  if (!region?.querySelector('tbody tr')) throw new Error('Open the seller product list first')
  const page = document.documentElement
  if (page.scrollWidth > page.clientWidth + 1) throw new Error('Seller page scrolls sideways')
  if (
    region.clientWidth < 500 &&
    (region.scrollWidth <= region.clientWidth || region.tabIndex !== 0)
  ) {
    throw new Error('The narrow table should scroll and be keyboard accessible')
  }
}
