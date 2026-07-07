/**
 * CampusConnect ERP - Register Page
 */

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { authApi } from '@/api/auth'
import toast from 'react-hot-toast'

export default function Register() {
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)

  const { register, handleSubmit, watch, formState: { errors } } = useForm()
  const password = watch('password')

  const onSubmit = async (data) => {
    setIsLoading(true)
    try {
      await authApi.register({
        email: data.email,
        username: data.username,
        password: data.password,
        first_name: data.first_name,
        last_name: data.last_name,
        phone: data.phone,
        role_id: parseInt(data.role_id),
      })
      toast.success('Account created! Please log in.')
      navigate('/login')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-primary-600 flex items-center justify-center text-2xl text-white mx-auto mb-3">🎓</div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Create Account</h1>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="form-label">First Name</label>
                <input className="form-input" {...register('first_name', { required: 'Required' })} />
                {errors.first_name && <p className="text-xs text-red-500 mt-1">{errors.first_name.message}</p>}
              </div>
              <div>
                <label className="form-label">Last Name</label>
                <input className="form-input" {...register('last_name', { required: 'Required' })} />
                {errors.last_name && <p className="text-xs text-red-500 mt-1">{errors.last_name.message}</p>}
              </div>
            </div>

            <div>
              <label className="form-label">Email Address</label>
              <input type="email" className="form-input" {...register('email', { required: 'Required' })} />
            </div>

            <div>
              <label className="form-label">Username</label>
              <input className="form-input" {...register('username', { required: 'Required', minLength: { value: 3, message: 'Min 3 chars' } })} />
              {errors.username && <p className="text-xs text-red-500 mt-1">{errors.username.message}</p>}
            </div>

            <div>
              <label className="form-label">Phone (optional)</label>
              <input type="tel" className="form-input" {...register('phone')} />
            </div>

            <div>
              <label className="form-label">Role</label>
              <select className="form-input" {...register('role_id', { required: 'Required' })}>
                <option value="3">Student</option>
                <option value="2">Faculty</option>
              </select>
            </div>

            <div>
              <label className="form-label">Password</label>
              <input type="password" className="form-input" {...register('password', {
                required: 'Required',
                minLength: { value: 8, message: 'Min 8 characters' },
                validate: v => /[A-Z]/.test(v) && /[0-9]/.test(v) || 'Must have uppercase and number'
              })} />
              {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>}
            </div>

            <div>
              <label className="form-label">Confirm Password</label>
              <input type="password" className="form-input" {...register('confirm_password', {
                required: 'Required',
                validate: v => v === password || 'Passwords do not match'
              })} />
              {errors.confirm_password && <p className="text-xs text-red-500 mt-1">{errors.confirm_password.message}</p>}
            </div>

            <button type="submit" disabled={isLoading} className="btn-primary w-full">
              {isLoading ? 'Creating...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-4">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 dark:text-primary-400 hover:underline font-medium">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
