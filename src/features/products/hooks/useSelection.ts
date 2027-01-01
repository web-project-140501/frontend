import { useSearchParams } from 'react-router'
import { comparisonIds, comparisonLimit } from '../api/productsApi'
import { useComparison } from '../api/useProducts'

export function useSelection() {
  const [params, setParams] = useSearchParams()
  const requested = comparisonIds(params.getAll('compare'))
  const query = useComparison(requested)
  const ids = query.data?.items.map((item) => item.product.id) ?? requested

  function search(values: string[]) {
    const next = new URLSearchParams(params)
    next.delete('compare')
    for (const id of values) next.append('compare', id)
    return next
  }

  function select(values: string[]) {
    setParams(search(values), { replace: true, preventScrollReset: true })
  }

  function toggle(id: string) {
    select(ids.includes(id) ? ids.filter((value) => value !== id) : comparisonIds([...ids, id]))
  }

  return {
    query,
    ids,
    toggle,
    clear: () => select([]),
    full: ids.length === comparisonLimit,
    search: search(ids).toString(),
  }
}
