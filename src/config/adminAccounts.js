/**
 * The 7 fixed WorkSphere Admin accounts (DEMO ONLY).
 *
 * - These are the ONLY accounts that can authenticate as Admin.
 * - They are NOT part of the employee database and cannot be created,
 *   edited or deleted through the Add Employee form.
 * - Plain-text credentials are acceptable for this frontend-only university
 *   demo; a real system must use a backend with hashed passwords.
 */
export const ADMIN_ACCOUNTS = Object.freeze([
  { id: 'admin-1', name: 'Amira Hassan', email: 'amira@novalab.com', password: 'Admin@Amira1' },
  { id: 'admin-2', name: 'Khaled Mansour', email: 'khaled.admin@novalab.com', password: 'Admin@Khaled2' },
  { id: 'admin-3', name: 'Nadia Farouk', email: 'nadia.admin@novalab.com', password: 'Admin@Nadia3' },
  { id: 'admin-4', name: 'Tarek Salem', email: 'tarek.admin@novalab.com', password: 'Admin@Tarek4' },
  { id: 'admin-5', name: 'Reem Adel', email: 'reem.admin@novalab.com', password: 'Admin@Reem5' },
  { id: 'admin-6', name: 'Hossam Ragab', email: 'hossam.admin@novalab.com', password: 'Admin@Hossam6' },
  { id: 'admin-7', name: 'Dina Samir', email: 'dina.admin@novalab.com', password: 'Admin@Dina7' },
].map((a) => Object.freeze(a)))

export function findAdminByEmail(email) {
  const key = String(email || '').trim().toLowerCase()
  return ADMIN_ACCOUNTS.find((a) => a.email === key) || null
}
