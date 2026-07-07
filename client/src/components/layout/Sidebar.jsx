/**
 * CampusConnect ERP — TabBar Component
 * ======================================
 * Horizontal navigation tabs below the header.
 * Replaces the old Sidebar entirely.
 */

import { NavLink } from 'react-router-dom'
import clsx from 'clsx'

export default function TabBar({ navItems }) {
  return (
    <div className="tab-bar no-scrollbar overflow-x-auto">
      {navItems.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          className={({ isActive }) =>
            clsx('tab-item', isActive && 'active')
          }
        >
          <span className="mr-1.5">{item.icon}</span>
          {item.label}
        </NavLink>
      ))}
    </div>
  )
}
