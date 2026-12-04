import type { Employee } from '../types';

/** Seed data — 24 Nova Labs employees (domain from the Figma login screen: novalabs.co). */
export const SEED_EMPLOYEES: Employee[] = [
  { id: 'emp-01', name: 'Mariam Carter', email: 'mariam.carter@novalabs.co', jobTitle: 'Engineering Manager', department: 'Engineering', role: 'Team Leader', status: 'Active', phone: '+20 100 214 5521', joinedAt: '2021-03-15' },
  { id: 'emp-02', name: 'Omar Adel', email: 'omar.adel@novalabs.co', jobTitle: 'Senior Frontend Engineer', department: 'Engineering', role: 'Employee', status: 'Active', phone: '+20 101 554 2310', joinedAt: '2021-09-01' },
  { id: 'emp-03', name: 'Lina Haddad', email: 'lina.haddad@novalabs.co', jobTitle: 'Backend Engineer', department: 'Engineering', role: 'Employee', status: 'Remote', phone: '+20 102 993 1184', joinedAt: '2022-01-10' },
  { id: 'emp-04', name: 'Youssef Nabil', email: 'youssef.nabil@novalabs.co', jobTitle: 'Mobile Engineer', department: 'Engineering', role: 'Employee', status: 'Active', phone: '+20 106 771 0042', joinedAt: '2022-04-18' },
  { id: 'emp-05', name: 'Sara Mostafa', email: 'sara.mostafa@novalabs.co', jobTitle: 'QA Engineer', department: 'Engineering', role: 'Employee', status: 'On leave', phone: '+20 109 120 8876', joinedAt: '2022-07-04' },
  { id: 'emp-06', name: 'Daniel Brooks', email: 'daniel.brooks@novalabs.co', jobTitle: 'DevOps Engineer', department: 'Engineering', role: 'Employee', status: 'Remote', phone: '+44 7700 900412', joinedAt: '2023-02-20' },
  { id: 'emp-07', name: 'Karim Fawzy', email: 'karim.fawzy@novalabs.co', jobTitle: 'Full-stack Engineer', department: 'Engineering', role: 'Employee', status: 'Active', phone: '+20 111 402 7765', joinedAt: '2023-06-12' },
  { id: 'emp-08', name: 'Nour Ibrahim', email: 'nour.ibrahim@novalabs.co', jobTitle: 'Design Lead', department: 'Design', role: 'Team Leader', status: 'Active', phone: '+20 112 330 9981', joinedAt: '2021-05-24' },
  { id: 'emp-09', name: 'Hana Saleh', email: 'hana.saleh@novalabs.co', jobTitle: 'Product Designer', department: 'Design', role: 'Employee', status: 'Active', phone: '+20 114 876 2209', joinedAt: '2022-03-07' },
  { id: 'emp-10', name: 'Ethan Clarke', email: 'ethan.clarke@novalabs.co', jobTitle: 'UX Researcher', department: 'Design', role: 'Employee', status: 'Remote', phone: '+1 415 555 0182', joinedAt: '2023-01-16' },
  { id: 'emp-11', name: 'Farida Kamal', email: 'farida.kamal@novalabs.co', jobTitle: 'Visual Designer', department: 'Design', role: 'Employee', status: 'Active', phone: '+20 115 640 3317', joinedAt: '2023-09-04' },
  { id: 'emp-12', name: 'Ahmed Samir', email: 'ahmed.samir@novalabs.co', jobTitle: 'Head of Product', department: 'Product', role: 'Team Leader', status: 'Active', phone: '+20 100 908 1123', joinedAt: '2020-11-02' },
  { id: 'emp-13', name: 'Grace Turner', email: 'grace.turner@novalabs.co', jobTitle: 'Product Manager', department: 'Product', role: 'Employee', status: 'Active', phone: '+44 7700 900877', joinedAt: '2022-08-22' },
  { id: 'emp-14', name: 'Mona Fathy', email: 'mona.fathy@novalabs.co', jobTitle: 'Product Analyst', department: 'Product', role: 'Employee', status: 'On leave', phone: '+20 101 223 4458', joinedAt: '2023-04-11' },
  { id: 'emp-15', name: 'Tarek Hassan', email: 'tarek.hassan@novalabs.co', jobTitle: 'Marketing Manager', department: 'Marketing', role: 'Team Leader', status: 'Active', phone: '+20 102 765 9034', joinedAt: '2021-07-19' },
  { id: 'emp-16', name: 'Chloe Martin', email: 'chloe.martin@novalabs.co', jobTitle: 'Content Strategist', department: 'Marketing', role: 'Employee', status: 'Remote', phone: '+33 6 12 34 56 78', joinedAt: '2022-10-03' },
  { id: 'emp-17', name: 'Rania Elsayed', email: 'rania.elsayed@novalabs.co', jobTitle: 'Growth Marketer', department: 'Marketing', role: 'Employee', status: 'Active', phone: '+20 106 118 5520', joinedAt: '2023-03-27' },
  { id: 'emp-18', name: 'Mostafa Gamal', email: 'mostafa.gamal@novalabs.co', jobTitle: 'SEO Specialist', department: 'Marketing', role: 'Employee', status: 'Active', phone: '+20 109 334 7781', joinedAt: '2024-01-08' },
  { id: 'emp-19', name: 'Laila Mansour', email: 'laila.mansour@novalabs.co', jobTitle: 'Operations Lead', department: 'Operations', role: 'Team Leader', status: 'Active', phone: '+20 111 556 2093', joinedAt: '2021-02-01' },
  { id: 'emp-20', name: 'James Walker', email: 'james.walker@novalabs.co', jobTitle: 'Finance Specialist', department: 'Operations', role: 'Employee', status: 'Active', phone: '+1 646 555 0147', joinedAt: '2022-05-30' },
  { id: 'emp-21', name: 'Yara Abdallah', email: 'yara.abdallah@novalabs.co', jobTitle: 'Project Coordinator', department: 'Operations', role: 'Employee', status: 'Remote', phone: '+20 112 900 4416', joinedAt: '2023-08-14' },
  { id: 'emp-22', name: 'Ali Mahmoud', email: 'ali.mahmoud@novalabs.co', jobTitle: 'IT Support Specialist', department: 'Operations', role: 'Employee', status: 'Active', phone: '+20 114 207 6658', joinedAt: '2024-02-19' },
  { id: 'emp-23', name: 'Salma Zaki', email: 'salma.zaki@novalabs.co', jobTitle: 'People Partner', department: 'People', role: 'Employee', status: 'Active', phone: '+20 115 381 0027', joinedAt: '2022-02-14' },
  { id: 'emp-24', name: 'Olivia Reed', email: 'olivia.reed@novalabs.co', jobTitle: 'Talent Acquisition Lead', department: 'People', role: 'Team Leader', status: 'On leave', phone: '+44 7700 900233', joinedAt: '2023-11-06' },
];
