import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  ArrowRight,
  Shield,
  LockKeyhole,
  Sun,
  Moon,
  Server,
} from 'lucide-react';
import { useTheme } from '@/lib/themeContext';
import { Button } from '@/components/ui/button';

export function RegisterPage(): React.JSX.Element {
  const { resolvedTheme, toggleTheme } = useTheme();

  return (
    <div className="flex min-h-screen w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans selection:bg-teal-500 selection:text-white">
      {/* =========================================================================
          LEFT PANEL: High-Tech Security Branding (Desktop Only)
      ========================================================================= */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 xl:p-16 bg-slate-900 text-white relative overflow-hidden border-r border-slate-800">
        {/* Glow Effects */}
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-teal-500/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-blue-500/15 blur-3xl pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none" />

        {/* Top Header & Logo */}
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-500/20 text-teal-400 ring-1 ring-teal-500/40 shadow-inner">
              <ShieldCheck className="h-6 w-6 text-teal-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold tracking-tight text-white">LabShop</span>
                <span className="rounded-full bg-teal-500/20 px-2 py-0.5 text-[10px] font-semibold text-teal-300 ring-1 ring-teal-500/30">
                  WAAP & CDN
                </span>
              </div>
              <p className="text-xs text-slate-400">CMC Telecom Cloud Security Hands-on Lab</p>
            </div>
          </div>
        </div>

        {/* Center Content */}
        <div className="relative z-10 my-auto py-10 space-y-8">
          <div className="space-y-3">
            <h1 className="text-3xl xl:text-4xl font-extrabold tracking-tight text-white leading-tight">
              Tạo Tài Khoản & <br />
              <span className="bg-gradient-to-r from-teal-400 via-teal-200 to-sky-400 bg-clip-text text-transparent">
                Tham Gia Môi Trường Lab
              </span>
            </h1>
            <p className="text-sm text-slate-400 max-w-lg leading-relaxed">
              Khởi tạo hồ sơ người dùng để trải nghiệm đầy đủ các tính năng thương mại điện tử,
              thử nghiệm giỏ hàng, đặt hàng Idempotent và thực hành kịch bản an ninh mạng.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 max-w-lg">
            <div className="flex items-start gap-3.5 rounded-xl bg-slate-800/60 p-3.5 ring-1 ring-slate-700/60 backdrop-blur-sm">
              <div className="rounded-lg bg-teal-500/20 p-2 text-teal-400">
                <Shield className="h-4 w-4" />
              </div>
              <div className="text-xs">
                <div className="font-semibold text-slate-200">Bảo mật mật khẩu Argon2id</div>
                <div className="text-slate-400 mt-0.5">Mật khẩu được băm an toàn theo tiêu chuẩn mã hóa chống dò quét GPU hiện đại.</div>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-xl bg-slate-800/60 p-3.5 ring-1 ring-slate-700/60 backdrop-blur-sm">
              <div className="rounded-lg bg-sky-500/20 p-2 text-sky-400">
                <LockKeyhole className="h-4 w-4" />
              </div>
              <div className="text-xs">
                <div className="font-semibold text-slate-200">Xác thực Stateless JWT</div>
                <div className="text-slate-400 mt-0.5">Phiên làm việc bảo mật cao với chuẩn JSON Web Token mã hóa khóa ký 256-bit.</div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Topology Indicator */}
        <div className="relative z-10 pt-6 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-2 font-mono text-[11px] text-slate-400">
            <Server className="h-3.5 w-3.5 text-teal-400" />
            <span>Client</span>
            <span>➔</span>
            <span className="text-teal-300">CMC CDN</span>
            <span>➔</span>
            <span className="text-sky-300">CMC WAF</span>
            <span>➔</span>
            <span className="text-slate-200">EC2 Origin</span>
          </div>
          <div>v2.0 Enterprise</div>
        </div>
      </div>

      {/* =========================================================================
          RIGHT PANEL: Pure Register Form
      ========================================================================= */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-6 sm:p-12 relative overflow-y-auto">
        {/* Top Controls: Dark/Light Mode Toggle */}
        <div className="absolute top-6 right-6 z-20">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            aria-label="Chuyển đổi giao diện Sáng / Tối"
            title="Chuyển đổi giao diện"
          >
            {resolvedTheme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-600" />}
          </button>
        </div>

        {/* Form Container */}
        <div className="w-full max-w-md space-y-6 my-auto py-8">
          {/* Mobile-only Branding */}
          <div className="lg:hidden text-center space-y-2">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-teal-600 text-white shadow-md">
              <ShieldCheck className="h-7 w-7" />
            </div>
            <div className="flex items-center justify-center gap-2">
              <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">LabShop</h2>
              <span className="rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-semibold text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                WAAP & CDN
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Khởi tạo tài khoản thực hành phòng Lab
            </p>
          </div>

          {/* Form Header */}
          <div className="space-y-1.5 text-center lg:text-left">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Đăng ký công khai đã đóng
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Hệ thống LabShop chỉ cấp phát tài khoản nội bộ thông qua Quản trị viên.
            </p>
          </div>

          {/* Notice Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-200/50 dark:border-slate-800/80 dark:bg-slate-900/90 dark:shadow-none space-y-5 backdrop-blur-sm">
            <div className="flex items-start gap-3 rounded-xl bg-amber-50 p-4 text-xs text-amber-900 dark:bg-amber-950/50 dark:text-amber-200 border border-amber-200/70 dark:border-amber-900/50">
              <LockKeyhole className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
              <div className="space-y-1.5 leading-relaxed">
                <p className="font-semibold">Không hỗ trợ tự đăng ký tài khoản</p>
                <p className="text-amber-800/90 dark:text-amber-300/90">
                  Để bảo vệ tài liệu API và môi trường thực hành WAAP/CDN, chỉ tài khoản Quản trị viên (Admin) mới có quyền tạo mới và phân quyền người dùng.
                </p>
              </div>
            </div>

            <Link to="/login" className="block">
              <Button
                type="button"
                size="lg"
                className="w-full gap-2 rounded-xl h-10 bg-teal-600 hover:bg-teal-700 text-white font-medium shadow-md shadow-teal-600/20 transition-all"
              >
                <span>Quay lại trang Đăng nhập</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
