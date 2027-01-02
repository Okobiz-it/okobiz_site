export interface JobFormData {
  _id?: string;
  title: string;
  slug: string;
  department: string;
  employmentType: string;
  workplaceType: string;
  location: string;
  experience: string;
  salary: string;
  vacancies: number;
  deadline: string;
  description: string;
  status: "active" | "closed";
  order: number;
}

export const DEPARTMENTS = [
  "Engineering",
  "Design & Creative",
  "Product & Project",
  "Quality Assurance & DevOps",
  "Marketing & Growth",
  "Sales & Accounts",
  "HR & Administration",
  "Customer Support",
  "Custom"
];

export const EMPLOYMENT_TYPES = ["Full-time", "Part-time", "Contract", "Internship"];
export const WORKPLACE_TYPES = ["On-site", "Remote", "Hybrid"];

export const DEFAULT_JOB_TEMPLATE = `<h2>Role Overview</h2>
<p>We are seeking a talented and passionate professional to join our engineering and technology team at okobiz. You will collaborate with cross-functional teams to build high-performance web systems and enterprise software for global businesses.</p>

<h2>Key Responsibilities</h2>
<ul>
  <li>Architect, develop, and deploy clean, maintainable software features.</li>
  <li>Collaborate with UI/UX designers, product leads, and QA specialists.</li>
  <li>Participate in peer code reviews, continuous integration, and performance benchmarking.</li>
</ul>

<h2>Required Qualifications &amp; Skills</h2>
<ul>
  <li>Proven track record in modern software engineering with hands-on framework experience.</li>
  <li>Deep understanding of web performance, database optimization, and API design.</li>
  <li>Clear communication skills and enthusiasm for innovative problem solving.</li>
</ul>

<h2>What We Offer (Perks &amp; Culture)</h2>
<ul>
  <li>Competitive industry salary with annual compensation reviews.</li>
  <li>2 Festival Bonuses per year (Eid-ul-Fitr &amp; Eid-ul-Adha).</li>
  <li>Subsidized nutritious daily lunch, unlimited artisanal coffee, and modern gaming lounge.</li>
  <li>Modern multi-display workstation in our Mirpur tech hub.</li>
</ul>`;

export const DEFAULT_FORM: JobFormData = {
  title: "",
  slug: "",
  department: "Engineering",
  employmentType: "Full-time",
  workplaceType: "On-site",
  location: "Mirpur, Dhaka 1216",
  experience: "2-4 Years",
  salary: "৳80,000 - ৳120,000 / month",
  vacancies: 1,
  deadline: "",
  description: DEFAULT_JOB_TEMPLATE,
  status: "active",
  order: 1
};

import { getClientLink } from "@/lib/utils/clientUrl";

