import { redirect } from "next/navigation";
import Link from "next/link";
import { getAuth } from "@/lib/auth";
import { CheckCircle2, Kanban, BarChart3, Users, Zap, ShieldCheck } from "lucide-react";

const SELLING_POINTS = [
  { icon: Kanban, text: "Drag-and-drop Kanban boards" },
  { icon: Users, text: "Team collaboration & RBAC" },
  { icon: BarChart3, text: "Analytics & activity tracking" },
  { icon: ShieldCheck, text: "Google OAuth + secure auth" },
  { icon: Zap, text: "Real-time notifications" },
  { icon: CheckCircle2, text: "Multi-workspace support" },
];

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const session = await getAuth();
  if (session) redirect("/");

  return (
    <div className="min-h-screen flex">
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-[52%] flex-col justify-between bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-700 p-12 text-white relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-white/5" />
          <div className="absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-white/5" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-64 w-64 rounded-full bg-white/3 blur-2xl" />
        </div>

        <div className="relative">
          <Link href="/" className="flex items-center gap-2.5 mb-16">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm text-base font-bold">
              T
            </div>
            <span className="text-xl font-bold">TaskFlow OS</span>
          </Link>

          <h1 className="text-3xl md:text-4xl font-bold leading-tight mb-4">
            Your team's productivity,
            <span className="block text-indigo-200">finally organized.</span>
          </h1>
          <p className="text-indigo-100 text-base leading-relaxed mb-10 max-w-sm">
            A production-ready project management workspace with everything your
            team needs to ship faster.
          </p>

          <div className="space-y-3">
            {SELLING_POINTS.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/15 backdrop-blur-sm">
                  <Icon className="h-3.5 w-3.5" />
                </div>
                <span className="text-sm text-indigo-100">{text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative">
          <div className="rounded-xl border border-white/20 bg-white/10 backdrop-blur-sm p-4">
            <p className="text-xs text-indigo-200 mb-1">Quick demo access</p>
            <p className="text-sm font-mono">
              <span className="text-indigo-200">email: </span>
              <span className="font-semibold">demo@taskflow.io</span>
            </p>
            <p className="text-sm font-mono">
              <span className="text-indigo-200">pass: </span>
              <span className="font-semibold">password123</span>
            </p>
          </div>
          <p className="text-xs text-indigo-300 mt-4">
            Built with Next.js 14 · TypeScript · PostgreSQL · Prisma
          </p>
        </div>
      </div>

      {/* Right panel — auth form */}
      <div className="flex flex-1 flex-col items-center justify-center bg-background px-6 py-12">
        {/* Mobile logo */}
        <Link href="/" className="flex lg:hidden items-center gap-2 mb-8">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
            T
          </div>
          <span className="text-lg font-bold">TaskFlow OS</span>
        </Link>

        <div className="w-full max-w-md">
          {children}
        </div>
      </div>
    </div>
  );
}
