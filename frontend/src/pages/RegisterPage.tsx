import React from 'react';
import { Link } from 'react-router-dom';
import {
  Store,
  ArrowRight,
  Package,
  ShoppingBag,
  LockKeyhole,
  Sun,
  Moon,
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
              <Store className="h-6 w-6 text-teal-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold tracking-tight text-white">TMH</span>
              </div>
              <p className="text-xs text-slate-400">Hệ thống đặt hàng &amp; quản trị</p>
            </div>
          </div>
        </div>

        {/* Center Content */}
        <div className="relative z-10 my-auto py-10 space-y-8">
          <div className="space-y-3">
            <h1 className="text-3xl xl:text-4xl font-extrabold tracking-tight text-white leading-tight">
              Đăng nhập <br />
              <span className="bg-gradient-to-r from-teal-400 via-teal-200 to-sky-400 bg-clip-text text-transparent">
                Cổng thông tin TMH
              </span>
            </h1>
            <p className="text-sm text-slate-400 max-w-lg leading-relaxed">
              Cổng truy cập dành cho thành viên và quản trị viên để tra cứu sản phẩm,
              theo dõi đơn hàng và xử lý yêu cầu hỗ trợ.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 max-w-lg">
            <div className="flex items-start gap-3.5 rounded-xl bg-slate-800/60 p-3.5 ring-1 ring-slate-700/60 backdrop-blur-sm">
              <div className="rounded-lg bg-teal-500/20 p-2 text-teal-400">
                <Package className="h-4 w-4" />
              </div>
              <div className="text-xs">
                <div className="font-semibold text-slate-200">Danh mục sản phẩm</div>
                <div className="text-slate-400 mt-0.5">Tra cứu thông tin, tình trạng tồn kho và bảng giá cập nhật.</div>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-xl bg-slate-800/60 p-3.5 ring-1 ring-slate-700/60 backdrop-blur-sm">
              <div className="rounded-lg bg-sky-500/20 p-2 text-sky-400">
                <ShoppingBag className="h-4 w-4" />
              </div>
              <div className="text-xs">
                <div className="font-semibold text-slate-200">Quản lý đơn hàng</div>
                <div className="text-slate-400 mt-0.5">Theo dõi giỏ hàng, thanh toán và tiến độ xử lý đơn hàng.</div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Footer Indicator */}
        <div className="relative z-10 pt-6 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-500">
          <div className="text-[11px] text-slate-400">
            Hệ thống truy cập nội bộ
          </div>
          <div>© 2026 TMH</div>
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
              <Store className="h-7 w-7" />
            </div>
            <div className="flex items-center justify-center gap-2">
              <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">TMH</h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Cổng thông tin hệ thống
            </p>
          </div>

          {/* Form Header */}
          <div className="space-y-1.5 text-center lg:text-left">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Đăng ký chưa mở công khai
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Hệ thống TMH hiện chỉ hỗ trợ đăng nhập bằng tài khoản đã được cấp.
            </p>
          </div>

          {/* Notice Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-200/50 dark:border-slate-800/80 dark:bg-slate-900/90 dark:shadow-none space-y-5 backdrop-blur-sm">
            <div className="flex items-start gap-3 rounded-xl bg-amber-50 p-4 text-xs text-amber-900 dark:bg-amber-950/50 dark:text-amber-200 border border-amber-200/70 dark:border-amber-900/50">
              <LockKeyhole className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
              <div className="space-y-1.5 leading-relaxed">
                <p className="font-semibold">Không hỗ trợ tự đăng ký tài khoản</p>
                <p className="text-amber-800/90 dark:text-amber-300/90">
                  Vui lòng liên hệ quản trị viên nếu bạn cần được cấp tài khoản và phân quyền truy cập.
                </p>
              </div>
            </div>

            <Link to="/login" className="block">
              <Button
                type="button"
                size="lg"
                className="w-full gap-2 rounded-xl h-10 bg-teal-600 hover:bg-teal-700 text-white font-medium shadow-md shadow-teal-600/20 transition-all"
              >
                <span>Quay lại đăng nhập</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
