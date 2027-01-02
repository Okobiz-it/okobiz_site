import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Sliders,
  Users,
  Briefcase,
  Package,
  BookOpen,
  GraduationCap,
  Server,
  FolderOpen,
  HelpCircle,
  MessageSquare,
  Settings,
  FileText,
  FilePlus,
  Files,
  Receipt,
  Layers,
  Image,
  Contact,
  GitBranch,
  CalendarClock,
  UserCheck,
  Megaphone,
  Wallet,
  Bot,
  FolderKanban,
  ShieldCheck,
  LifeBuoy,
  MessagesSquare,
  Boxes,
  UserPlus,
  Stethoscope,
  UtensilsCrossed,
  Blocks,
} from "lucide-react";

export interface SubMenuItem {
  name: string;
  href: string;
  icon?: LucideIcon;
  subItems?: SubMenuItem[];
}

export interface MenuItem {
  name: string;
  href: string;
  icon: LucideIcon;
  subItems?: SubMenuItem[];
}

// Menu Hierarchy: 1. Overview -> 2. Client CMS -> 3. CRM -> 4. Quotation & Bill -> 5. Okobiz Software (BizPos, BizPharma, Restobiz)
export const MENU_ITEMS: MenuItem[] = [
  {
    name: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Client CMS",
    href: "/dashboard/hero",
    icon: Layers,
    subItems: [
      { name: "Hero Slides", href: "/dashboard/hero", icon: Sliders },
      { name: "Client Partners", href: "/dashboard/clients", icon: Users },
      { name: "Services", href: "/dashboard/services", icon: Server },
      { name: "↳ Software in Services", href: "/dashboard/products", icon: Package },
      { name: "Portfolio Projects", href: "/dashboard/portfolio", icon: Briefcase },
      { name: "Blog Posts", href: "/dashboard/blogs", icon: BookOpen },
      { name: "Gallery", href: "/dashboard/gallery", icon: FolderOpen },
      { name: "Career", href: "/dashboard/career", icon: GraduationCap },
      { name: "Media Library", href: "/dashboard/media", icon: Image },
      { name: "FAQs", href: "/dashboard/faqs", icon: HelpCircle },
      { name: "Inquiries", href: "/dashboard/inquiries", icon: MessageSquare },
      { name: "Site Settings", href: "/dashboard/settings", icon: Settings },
    ],
  },
  {
    name: "CRM",
    href: "/dashboard/crm",
    icon: Contact,
    subItems: [
      { name: "Customer Profiling", href: "/dashboard/crm", icon: Users },
      { name: "Sales Pipeline (Opportunities)", href: "/dashboard/crm/funnels", icon: GitBranch },
      { name: "Projects (Delivery)", href: "/dashboard/crm/projects", icon: FolderKanban },
      { name: "Sales Hierarchy & Team", href: "/dashboard/crm/salesmen", icon: UserCheck },
      { name: "Meet Schedule & Re-touch", href: "/dashboard/crm/meetings", icon: CalendarClock },
      { name: "Finances & R/Y/G Split", href: "/dashboard/crm/finances", icon: Wallet },
      { name: "Promotional Campaigns", href: "/dashboard/crm/campaigns", icon: Megaphone },
      { name: "Sales Machine (15 Jobs)", href: "/dashboard/crm/automations", icon: Bot },
    ],
  },
  {
    name: "Quotation & Bill",
    href: "/dashboard/quotations",
    icon: FileText,
    subItems: [
      { name: "Create Quotation", href: "/dashboard/quotations/create", icon: FilePlus },
      { name: "Create Bill", href: "/dashboard/quotations/create-bill", icon: FilePlus },
      { name: "Manage Quotations", href: "/dashboard/quotations", icon: Files },
      { name: "Manage Bills", href: "/dashboard/quotations/manage-bills", icon: Receipt },
    ],
  },
  {
    name: "Okobiz Software",
    href: "/dashboard/bizpos/verifications",
    icon: Blocks,
    subItems: [
      {
        name: "BizPos",
        href: "/dashboard/bizpos/verifications",
        icon: Boxes,
        subItems: [
          { name: "Pending Approvals & KYC", href: "/dashboard/bizpos/verifications", icon: ShieldCheck },
          { name: "Support Tickets", href: "/dashboard/bizpos/support-tickets", icon: LifeBuoy },
          { name: "Live Chat Enquiries", href: "/dashboard/bizpos/live-chat", icon: MessagesSquare },
          {
            name: "Staff Management",
            href: "/dashboard/bizpos/staffs",
            icon: Users,
            subItems: [
              { name: "Create Staff", href: "/dashboard/bizpos/staffs/create", icon: UserPlus },
              { name: "Staff List", href: "/dashboard/bizpos/staffs", icon: Users },
            ],
          },
        ],
      },
      {
        name: "BizPharma",
        href: "/dashboard/bizpharma/verifications",
        icon: Stethoscope,
        subItems: [
          { name: "Pending Approvals & KYC", href: "/dashboard/bizpharma/verifications", icon: ShieldCheck },
          { name: "Support Tickets", href: "/dashboard/bizpharma/support-tickets", icon: LifeBuoy },
          { name: "Live Chat Enquiries", href: "/dashboard/bizpharma/live-chat", icon: MessagesSquare },
          {
            name: "Staff Management",
            href: "/dashboard/bizpharma/staffs",
            icon: Users,
            subItems: [
              { name: "Create Staff", href: "/dashboard/bizpharma/staffs/create", icon: UserPlus },
              { name: "Staff List", href: "/dashboard/bizpharma/staffs", icon: Users },
            ],
          },
        ],
      },
      {
        name: "Restobiz",
        href: "/dashboard/restobiz/verifications",
        icon: UtensilsCrossed,
        subItems: [
          { name: "Pending Approvals & KYC", href: "/dashboard/restobiz/verifications", icon: ShieldCheck },
          { name: "Support Tickets", href: "/dashboard/restobiz/support-tickets", icon: LifeBuoy },
          { name: "Live Chat Enquiries", href: "/dashboard/restobiz/live-chat", icon: MessagesSquare },
          {
            name: "Staff Management",
            href: "/dashboard/restobiz/staffs",
            icon: Users,
            subItems: [
              { name: "Create Staff", href: "/dashboard/restobiz/staffs/create", icon: UserPlus },
              { name: "Staff List", href: "/dashboard/restobiz/staffs", icon: Users },
            ],
          },
        ],
      },
    ],
  },
];
