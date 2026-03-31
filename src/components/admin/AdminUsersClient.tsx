'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/types/database'

interface AdminUsersClientProps {
  profiles: Profile[]
  currentUserId: string
}

export function AdminUsersClient({ profiles, currentUserId }: AdminUsersClientProps) {
  const [userProfiles, setUserProfiles] = useState(profiles)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const supabase = createClient()

  const toggleRole = async (userId: string, currentRole: string) => {
    setUpdatingId(userId)
    const newRole = currentRole === 'admin' ? 'staff' : 'admin'

    const { error } = await supabase
      .from('profiles')
      .update({ role: newRole })
      .eq('id', userId)

    if (error) {
      alert(error.message)
      setUpdatingId(null)
      return
    }

    setUserProfiles((prev) =>
      prev.map((p) => (p.id === userId ? { ...p, role: newRole as 'admin' | 'staff' } : p))
    )
    setUpdatingId(null)
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border-default bg-surface">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-border-default">
            <th className="px-4 py-3 font-medium text-text-muted">Name</th>
            <th className="px-4 py-3 font-medium text-text-muted">Email</th>
            <th className="px-4 py-3 font-medium text-text-muted">Role</th>
            <th className="px-4 py-3 font-medium text-text-muted">Action</th>
          </tr>
        </thead>
        <tbody>
          {userProfiles.map((profile) => (
            <tr key={profile.id} className="border-b border-border-default last:border-0">
              <td className="px-4 py-3 font-medium text-text-primary">
                {profile.full_name || '—'}
              </td>
              <td className="px-4 py-3 text-text-muted">{profile.email || '—'}</td>
              <td className="px-4 py-3">
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                    profile.role === 'admin'
                      ? 'bg-text-purple/10 text-text-purple'
                      : 'bg-overlay/30 text-text-muted'
                  }`}
                >
                  {profile.role}
                </span>
              </td>
              <td className="px-4 py-3">
                {profile.id === currentUserId ? (
                  <span className="text-xs text-text-muted">Current user</span>
                ) : (
                  <button
                    onClick={() => toggleRole(profile.id, profile.role)}
                    disabled={updatingId === profile.id}
                    className="min-h-touch rounded-md border border-border-default px-3 py-1.5 text-xs font-medium text-text-muted transition-colors hover:bg-overlay/30 disabled:opacity-50"
                  >
                    {updatingId === profile.id
                      ? 'Updating...'
                      : profile.role === 'admin'
                        ? 'Set Staff'
                        : 'Set Admin'}
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
