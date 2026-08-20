import { Fragment, type ReactNode } from 'react'
import { EmptyState } from './EmptyState'

// Generic component: `<List<T>>` renders any array of items without List
// itself knowing what a T looks like — the caller supplies `renderItem` and
// `keyExtractor`, so this one component works for movies, watchlist rows,
// or anything else. `itemWrapperClassName` is optional because not every
// caller wants each item wrapped (a Bootstrap grid needs a `.col` per item;
// a `list-group` needs its children unwrapped).
interface ListProps<T> {
  items: T[]
  renderItem: (item: T) => ReactNode
  keyExtractor: (item: T) => string
  emptyMessage: string
  className?: string
  itemWrapperClassName?: string
}

export const List = <T,>({
  items,
  renderItem,
  keyExtractor,
  emptyMessage,
  className = 'row row-cols-2 row-cols-md-4 g-3',
  itemWrapperClassName,
}: ListProps<T>) => {
  if (items.length === 0) {
    return <EmptyState message={emptyMessage} />
  }

  return (
    <div className={className}>
      {items.map((item) =>
        itemWrapperClassName ? (
          <div key={keyExtractor(item)} className={itemWrapperClassName}>
            {renderItem(item)}
          </div>
        ) : (
          <Fragment key={keyExtractor(item)}>{renderItem(item)}</Fragment>
        ),
      )}
    </div>
  )
}
