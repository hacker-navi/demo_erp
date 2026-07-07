/**
 * CampusConnect ERP — Shared UI Components
 * ===========================================
 * Updated for top-header + tab-bar layout with warm accents.
 */

import clsx from 'clsx'

// ── Skeleton ──────────────────────────────────────────────────────────────────
export function Skeleton({ className }) {
  return <div className={clsx('skeleton', className)} />
}

export function StatCardSkeleton() {
  return (
    <div className="stat-card">
      <Skeleton className="w-10 h-10 rounded-lg" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-6 w-14" />
      </div>
    </div>
  )
}

export function TableSkeleton({ rows = 5, cols = 4 }) {
  return (
    <div className="table-container">
      <div className="p-4 space-y-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex gap-4">
            {Array.from({ length: cols }).map((_, j) => (
              <Skeleton key={j} className="h-8 flex-1" />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Stat Card ─────────────────────────────────────────────────────────────────
const ACCENT_MAP = {
  blue:   'indigo',
  green:  'emerald',
  purple: 'indigo',
  orange: 'amber',
  red:    'coral',
  teal:   'cyan',
}

export function StatCard({ icon, label, value, subtitle, color = 'blue', trend }) {
  const accent = ACCENT_MAP[color] || 'indigo'
  return (
    <div className={clsx('stat-card', accent)}>
      <div className={clsx('stat-icon', accent)}>
        <span>{icon}</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-2xs font-semibold uppercase tracking-widest text-slate-400">{label}</p>
        <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1 leading-none">{value}</p>
        {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
      </div>
      {trend != null && (
        <div className={clsx(
          'self-start text-xs font-semibold px-2 py-0.5 rounded-full',
          trend > 0 ? 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/30'
                    : 'text-red-500 bg-red-50 dark:bg-red-950/30'
        )}>
          {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
        </div>
      )}
    </div>
  )
}

// ── Page Header ───────────────────────────────────────────────────────────────
export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
      <div>
        <h1 className="page-title">{title}</h1>
        {subtitle && <p className="page-subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
    </div>
  )
}

// ── Empty State ───────────────────────────────────────────────────────────────
export function EmptyState({ icon = '📭', title, message }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">{icon}</div>
      <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-1">{title}</h3>
      {message && <p className="text-xs text-slate-400 max-w-xs">{message}</p>}
    </div>
  )
}

// ── Badge ─────────────────────────────────────────────────────────────────────
export function Badge({ children, variant = 'gray' }) {
  const variants = {
    green:  'badge-green',
    red:    'badge-red',
    yellow: 'badge-yellow',
    blue:   'badge-blue',
    gray:   'badge-gray',
  }
  return <span className={variants[variant] || variants.gray}>{children}</span>
}

// ── Pagination ────────────────────────────────────────────────────────────────
export function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null
  return (
    <div className="flex items-center justify-between pt-4 mt-2 border-t border-surface-100 dark:border-ink-700">
      <p className="text-xs text-slate-400">
        Page <span className="font-semibold text-slate-600 dark:text-slate-300">{page}</span> of {totalPages}
      </p>
      <div className="flex items-center gap-1">
        <button onClick={() => onPageChange(page - 1)} disabled={page <= 1}
          className="btn-icon w-8 h-8 text-xs disabled:opacity-30">‹</button>
        {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
          const pageNum = i + 1
          return (
            <button key={pageNum} onClick={() => onPageChange(pageNum)}
              className={clsx(
                'w-8 h-8 rounded-lg text-xs font-semibold transition-colors',
                page === pageNum
                  ? 'text-white'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-surface-100 dark:hover:bg-ink-700'
              )}
              style={page === pageNum ? { background: '#635BFF' } : {}}
            >
              {pageNum}
            </button>
          )
        })}
        <button onClick={() => onPageChange(page + 1)} disabled={page >= totalPages}
          className="btn-icon w-8 h-8 text-xs disabled:opacity-30">›</button>
      </div>
    </div>
  )
}

// ── Search Input ──────────────────────────────────────────────────────────────
export function SearchInput({ value, onChange, placeholder = 'Search...' }) {
  return (
    <div className="search-input-wrap">
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
      <input type="text" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="search-input" />
    </div>
  )
}

// ── Modal ─────────────────────────────────────────────────────────────────────
export function Modal({ isOpen, onClose, title, children, maxWidth = 'max-w-lg' }) {
  if (!isOpen) return null
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className={clsx('modal-panel', maxWidth)} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">{title}</h2>
          <button onClick={onClose} className="btn-icon w-8 h-8 p-0">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  )
}

// ── Form Error ────────────────────────────────────────────────────────────────
export function FormError({ message }) {
  if (!message) return null
  return <p className="form-error">{message}</p>
}

// ── Spinner ───────────────────────────────────────────────────────────────────
export function Spinner({ size = 'md' }) {
  const sizes = { sm: 'w-4 h-4 border-2', md: 'w-8 h-8 border-[3px]', lg: 'w-12 h-12 border-4' }
  return (
    <div className={clsx('border-surface-200 dark:border-ink-700 rounded-full animate-spin', sizes[size])}
      style={{ borderTopColor: '#635BFF' }} />
  )
}

// ── Attendance Badge ──────────────────────────────────────────────────────────
export function AttendanceBadge({ percentage }) {
  if (percentage >= 75) return <Badge variant="green">{percentage}% ✓</Badge>
  if (percentage >= 60) return <Badge variant="yellow">{percentage}% ⚠</Badge>
  return <Badge variant="red">{percentage}% ✗</Badge>
}

// ── Grade Badge ───────────────────────────────────────────────────────────────
export function GradeBadge({ grade }) {
  const variants = { 'O': 'green', 'A+': 'green', 'A': 'blue', 'B+': 'blue', 'B': 'yellow', 'C': 'yellow', 'F': 'red' }
  return <Badge variant={variants[grade] || 'gray'}>{grade}</Badge>
}
