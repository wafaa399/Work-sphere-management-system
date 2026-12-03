// Save user data
export function saveUser(user) {
  localStorage.setItem('worksphereUser', JSON.stringify(user))
}

// Get saved user data
export function getUser() {
  const user = localStorage.getItem('worksphereUser')
  return user ? JSON.parse(user) : null
}

// Remove user data
export function clearUser() {
  localStorage.removeItem('worksphereUser')
}