import type { Employee } from '../types';

/**
 * Seed data: 24 Nova Labs employees.
 * - Uses only the 5 approved company departments (Engineering, Product, Design, Marketing, Human Resources).
 * - Uses the exact company email domain `@novalab`.
 * - The first 7 match the shared team in `src/data/projects.js` so Projects/Tasks and Employees stay aligned.
 */
export const SEED_EMPLOYEES: Employee[] = [
  { id: 'maya', name: 'Maya Chen', email: 'maya@novalab', jobTitle: 'Engineering Lead', department: 'Engineering', role: 'Team Leader', status: 'Active', phone: '+20 100 214 5521', joinedAt: '2021-03-15' },
  { id: 'omar', name: 'Omar Haddad', email: 'omar@novalab', jobTitle: 'Backend Engineer', department: 'Engineering', role: 'Employee', status: 'Active', phone: '+20 101 554 2310', joinedAt: '2021-09-01' },
  { id: 'sara', name: 'Sara Lindqvist', email: 'sara@novalab', jobTitle: 'Product Designer', department: 'Design', role: 'Team Leader', status: 'Active', phone: '+46 70 123 4567', joinedAt: '2021-05-24' },
  { id: 'daniel', name: 'Daniel Park', email: 'daniel@novalab', jobTitle: 'Frontend Engineer', department: 'Engineering', role: 'Employee', status: 'Remote', phone: '+1 415 555 0182', joinedAt: '2022-01-10' },
  { id: 'priya', name: 'Priya Nair', email: 'priya@novalab', jobTitle: 'Data Analyst', department: 'Product', role: 'Team Leader', status: 'Active', phone: '+91 98200 12345', joinedAt: '2022-03-07' },
  { id: 'leo', name: 'Leo Martins', email: 'leo@novalab', jobTitle: 'QA Engineer', department: 'Engineering', role: 'Employee', status: 'On leave', phone: '+351 912 345 678', joinedAt: '2022-07-04' },
  { id: 'hana', name: 'Hana Sato', email: 'hana@novalab', jobTitle: 'Marketing Lead', department: 'Marketing', role: 'Team Leader', status: 'Active', phone: '+81 90 1234 5678', joinedAt: '2021-07-19' },
  { id: 'emp-08', name: 'Youssef Nabil', email: 'youssef.nabil@novalab', jobTitle: 'Mobile Engineer', department: 'Engineering', role: 'Employee', status: 'Active', phone: '+20 106 771 0042', joinedAt: '2022-04-18' },
  { id: 'emp-09', name: 'Karim Fawzy', email: 'karim.fawzy@novalab', jobTitle: 'Full-stack Engineer', department: 'Engineering', role: 'Employee', status: 'Active', phone: '+20 111 402 7765', joinedAt: '2023-06-12' },
  { id: 'emp-10', name: 'Daniel Brooks', email: 'daniel.brooks@novalab', jobTitle: 'DevOps Engineer', department: 'Engineering', role: 'Employee', status: 'Remote', phone: '+44 7700 900412', joinedAt: '2023-02-20' },
  { id: 'emp-11', name: 'Nour Ibrahim', email: 'nour.ibrahim@novalab', jobTitle: 'UI Designer', department: 'Design', role: 'Employee', status: 'Active', phone: '+20 112 330 9981', joinedAt: '2022-11-24' },
  { id: 'emp-12', name: 'Ethan Clarke', email: 'ethan.clarke@novalab', jobTitle: 'UX Researcher', department: 'Design', role: 'Employee', status: 'Remote', phone: '+1 646 555 0199', joinedAt: '2023-01-16' },
  { id: 'emp-13', name: 'Farida Kamal', email: 'farida.kamal@novalab', jobTitle: 'Visual Designer', department: 'Design', role: 'Employee', status: 'Active', phone: '+20 115 640 3317', joinedAt: '2023-09-04' },
  { id: 'emp-14', name: 'Grace Turner', email: 'grace.turner@novalab', jobTitle: 'Product Manager', department: 'Product', role: 'Employee', status: 'Active', phone: '+44 7700 900877', joinedAt: '2022-08-22' },
  { id: 'emp-15', name: 'Mona Fathy', email: 'mona.fathy@novalab', jobTitle: 'Product Analyst', department: 'Product', role: 'Employee', status: 'On leave', phone: '+20 101 223 4458', joinedAt: '2023-04-11' },
  { id: 'emp-16', name: 'Chloe Martin', email: 'chloe.martin@novalab', jobTitle: 'Content Strategist', department: 'Marketing', role: 'Employee', status: 'Remote', phone: '+33 6 12 34 56 78', joinedAt: '2022-10-03' },
  { id: 'emp-17', name: 'Rania Elsayed', email: 'rania.elsayed@novalab', jobTitle: 'Growth Marketer', department: 'Marketing', role: 'Employee', status: 'Active', phone: '+20 106 118 5520', joinedAt: '2023-03-27' },
  { id: 'emp-18', name: 'Mostafa Gamal', email: 'mostafa.gamal@novalab', jobTitle: 'SEO Specialist', department: 'Marketing', role: 'Employee', status: 'Active', phone: '+20 109 334 7781', joinedAt: '2024-01-08' },
  { id: 'emp-19', name: 'Laila Mansour', email: 'laila.mansour@novalab', jobTitle: 'Technical Program Manager', department: 'Product', role: 'Team Leader', status: 'Active', phone: '+20 111 556 2093', joinedAt: '2021-02-01' },
  { id: 'emp-20', name: 'James Walker', email: 'james.walker@novalab', jobTitle: 'HR Operations Specialist', department: 'Human Resources', role: 'Employee', status: 'Active', phone: '+1 646 555 0147', joinedAt: '2022-05-30' },
  { id: 'emp-21', name: 'Yara Abdallah', email: 'yara.abdallah@novalab', jobTitle: 'Product Coordinator', department: 'Product', role: 'Employee', status: 'Remote', phone: '+20 112 900 4416', joinedAt: '2023-08-14' },
  { id: 'emp-22', name: 'Ali Mahmoud', email: 'ali.mahmoud@novalab', jobTitle: 'Platform Engineer', department: 'Engineering', role: 'Employee', status: 'Active', phone: '+20 114 207 6658', joinedAt: '2024-02-19' },
  { id: 'emp-23', name: 'Salma Zaki', email: 'salma.zaki@novalab', jobTitle: 'People Partner', department: 'Human Resources', role: 'Employee', status: 'Active', phone: '+20 115 381 0027', joinedAt: '2022-02-14' },
  { id: 'emp-24', name: 'Olivia Reed', email: 'olivia.reed@novalab', jobTitle: 'Talent Acquisition Lead', department: 'Human Resources', role: 'Team Leader', status: 'On leave', phone: '+44 7700 900233', joinedAt: '2023-11-06' },
];
