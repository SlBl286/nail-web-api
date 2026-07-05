"use client";

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Calendar,
  User as UserIcon,
  Phone,
  Mail,
  Clock,
  DollarSign,
  Star,
  CheckCircle,
  AlertCircle,
  Plus,
  Trash2,
  Check,
  X,
  RefreshCw,
  Gift,
  Shield,
  Layers,
  Award
} from "lucide-react";

interface Service {
  id: string;
  name: string;
  price: number;
  duration: number;
  description: string | null;
  image: string | null;
}

interface Staff {
  id: string;
  name: string;
  avatar: string | null;
  roleDescription: string | null;
  rating: number;
}

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  points: number;
  pointTransactions: PointTransaction[];
  bookings?: Booking[];
}

interface PointTransaction {
  id: string;
  points: number;
  type: string;
  description: string;
  createdAt: string;
}

interface Booking {
  id: string;
  customerId: string;
  customer: User;
  staffId: string | null;
  staff: Staff | null;
  serviceId: string;
  service: Service;
  dateTime: string;
  status: string;
  note: string | null;
  createdAt: string;
}

export default function Home() {
  // Views
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminTab, setAdminTab] = useState<"bookings" | "services" | "staff">("bookings");

  // Core Data
  const [services, setServices] = useState<Service[]>([]);
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);

  // Loading States
  const [loadingData, setLoadingData] = useState(true);
  const [loadingBookings, setLoadingBookings] = useState(false);

  // Booking Wizard State
  const [bookingStep, setBookingStep] = useState(1);
  const [selServiceId, setSelServiceId] = useState("");
  const [selStaffId, setSelStaffId] = useState("auto"); // "auto" or staff ID
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("");
  const [custName, setCustName] = useState("");
  const [custEmail, setCustEmail] = useState("");
  const [custNote, setCustNote] = useState("");
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [bookingResult, setBookingResult] = useState<Booking | null>(null);

  // Points Lookup State
  const [lookupEmail, setLookupEmail] = useState("");
  const [lookupResult, setLookupResult] = useState<User | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState("");

  // Admin Form States
  const [srvName, setSrvName] = useState("");
  const [srvPrice, setSrvPrice] = useState("");
  const [srvDuration, setSrvDuration] = useState("");
  const [srvDesc, setSrvDesc] = useState("");
  const [stfName, setStfName] = useState("");
  const [stfRole, setStfRole] = useState("");
  const [stfRating, setStfRating] = useState("5.0");

  // Fetch initial services & staff
  const fetchData = async () => {
    try {
      setLoadingData(true);
      const [resServices, resStaff] = await Promise.all([
        fetch("/api/services").then((res) => res.json()),
        fetch("/api/staff").then((res) => res.json()),
      ]);
      setServices(resServices);
      setStaffList(resStaff);
    } catch (e) {
      console.error("Error loading data:", e);
    } finally {
      setLoadingData(false);
    }
  };

  // Fetch bookings (Admin only)
  const fetchBookingsList = async () => {
    try {
      setLoadingBookings(true);
      const res = await fetch("/api/bookings");
      const data = await res.json();
      setBookings(data);
    } catch (e) {
      console.error("Error loading bookings:", e);
    } finally {
      setLoadingBookings(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (isAdmin) {
      fetchBookingsList();
    }
  }, [isAdmin]);

  // Set default booking date to tomorrow
  useEffect(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setBookingDate(tomorrow.toISOString().split("T")[0]);
    setBookingTime("09:00");
  }, []);

  // Handle Create Booking
  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!custEmail || !custName || !selServiceId || !bookingDate || !bookingTime) {
      alert("Vui lòng điền đầy đủ các thông tin bắt buộc!");
      return;
    }

    try {
      setSubmittingBooking(true);
      const dateTimeStr = `${bookingDate}T${bookingTime}:00`;
      
      const payload = {
        email: custEmail.trim().toLowerCase(),
        name: custName.trim(),
        serviceId: selServiceId,
        staffId: selStaffId === "auto" ? null : selStaffId,
        dateTime: dateTimeStr,
        note: custNote.trim(),
      };

      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Không thể đặt lịch hẹn");
      }

      const result = await response.json();
      setBookingResult(result);
      setBookingStep(5); // Show success screen
      
      // Reset forms
      setSelServiceId("");
      setSelStaffId("auto");
      setCustNote("");
    } catch (err: any) {
      alert(`Đã xảy ra lỗi: ${err.message}`);
    } finally {
      setSubmittingBooking(false);
    }
  };

  // Admin: Update Booking Status
  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) throw new Error("Cập nhật thất bại");

      await fetchBookingsList(); // Reload bookings
      alert("Đã cập nhật trạng thái lịch hẹn thành công!");
    } catch (e: any) {
      alert(`Lỗi: ${e.message}`);
    }
  };

  // Admin: Delete Booking
  const handleDeleteBooking = async (id: string) => {
    if (!confirm("Bạn có chắc chắn muốn hủy lịch hẹn này?")) return;
    try {
      const response = await fetch(`/api/bookings/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Xóa thất bại");

      await fetchBookingsList();
      alert("Đã xóa cuộc hẹn thành công!");
    } catch (e: any) {
      alert(`Lỗi: ${e.message}`);
    }
  };

  // Customer: Check Member Points
  const handlePointsLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupEmail.trim()) return;

    try {
      setLookupLoading(true);
      setLookupError("");
      setLookupResult(null);

      const response = await fetch(`/api/users/points?email=${encodeURIComponent(lookupEmail.trim())}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Không tìm thấy thông tin khách hàng");
      }

      setLookupResult(data);
    } catch (err: any) {
      setLookupError(err.message);
    } finally {
      setLookupLoading(false);
    }
  };

  // Admin: Add Service
  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!srvName || !srvPrice || !srvDuration) return;

    try {
      const response = await fetch("/api/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: srvName,
          price: srvPrice,
          duration: srvDuration,
          description: srvDesc,
        }),
      });

      if (!response.ok) throw new Error("Không thể thêm dịch vụ");

      setSrvName("");
      setSrvPrice("");
      setSrvDuration("");
      setSrvDesc("");
      await fetchData();
      alert("Đã thêm dịch vụ mới!");
    } catch (e: any) {
      alert(e.message);
    }
  };

  // Admin: Add Staff
  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stfName) return;

    try {
      const response = await fetch("/api/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: stfName,
          roleDescription: stfRole,
          rating: stfRating,
        }),
      });

      if (!response.ok) throw new Error("Không thể thêm nhân viên");

      setStfName("");
      setStfRole("");
      setStfRating("5.0");
      await fetchData();
      alert("Đã thêm nhân viên mới!");
    } catch (e: any) {
      alert(e.message);
    }
  };

  const getMembershipTier = (points: number) => {
    if (points >= 500) return { name: "VIP Kim Cương", color: "from-blue-600 to-indigo-800" };
    if (points >= 300) return { name: "VIP Vàng", color: "from-amber-400 to-amber-700" };
    if (points >= 100) return { name: "Thành Viên Bạc", color: "from-zinc-400 to-zinc-600" };
    return { name: "Thành Viên Mới", color: "from-rose-400 to-rose-600" };
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(price);
  };

  const formatDateTime = (dateStr: string) => {
    const d = new Date(dateStr);
    return `${d.getHours().toString().padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")} ngày ${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
  };

  const timeSlots = [
    "09:00", "10:00", "11:00", "12:00",
    "13:30", "14:30", "15:30", "16:30", "17:30", "18:30"
  ];

  return (
    <div className="flex-1 bg-[#FFF9F9] min-h-screen text-[#4A2C2A] font-sans selection:bg-primary selection:text-white pb-20">
      
      {/* HEADER SECTION */}
      <header className="sticky top-0 z-40 bg-white/70 backdrop-blur-md border-b border-primary/10 shadow-sm transition-all duration-300">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-10 w-10 bg-primary rounded-full flex items-center justify-center text-white font-serif text-xl font-bold shadow-md animate-pulse">
              NL
            </div>
            <div>
              <span className="font-serif text-xl font-bold tracking-widest text-dark block">NAIL LABOR</span>
              <span className="text-[9px] uppercase tracking-wider text-primary font-semibold block -mt-1">Luxury Salon & Spa</span>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
              <a href="#services" onClick={() => setIsAdmin(false)} className="hover:text-primary transition-colors">Dịch vụ</a>
              <a href="#booking" onClick={() => setIsAdmin(false)} className="hover:text-primary transition-colors">Đặt lịch hẹn</a>
              <a href="#loyalty" onClick={() => setIsAdmin(false)} className="hover:text-primary transition-colors">Tích điểm VIP</a>
            </nav>

            {/* Role Switcher */}
            <div className="flex items-center bg-accent/20 p-1 rounded-full border border-primary/10">
              <button
                onClick={() => setIsAdmin(false)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 flex items-center gap-1.5 ${
                  !isAdmin ? "bg-primary text-white shadow-md" : "text-[#7A5A57] hover:text-dark"
                }`}
              >
                <Sparkles size={13} />
                Khách Hàng
              </button>
              <button
                onClick={() => setIsAdmin(true)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 flex items-center gap-1.5 ${
                  isAdmin ? "bg-dark text-white shadow-md" : "text-[#7A5A57] hover:text-dark"
                }`}
              >
                <Shield size={13} />
                Quản Trị Viên
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* RENDER VIEW: CUSTOMER LANDING PAGE */}
      {!isAdmin ? (
        <div className="animate-fade-in">
          
          {/* HERO SECTION */}
          <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-[#FFF9F9] to-accent/20 py-24 md:py-32">
            <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
              <div className="flex flex-col gap-6 text-left">
                <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-semibold tracking-wide w-fit">
                  <Sparkles size={14} className="animate-spin" />
                  Ưu đãi 10% cho thành viên mới
                </div>
                <h1 className="font-serif text-5xl md:text-6xl font-bold leading-tight text-dark">
                  Nâng niu <br />
                  <span className="text-primary italic font-normal">đôi tay</span> của bạn
                </h1>
                <p className="text-base text-[#7A5A57] leading-relaxed max-w-lg">
                  Nail Labor mang đến trải nghiệm làm móng nghệ thuật cao cấp trong không gian thư giãn sang trọng. Nơi đôi bàn tay của bạn được trân trọng và chăm sóc tỉ mỉ bởi thợ nail lành nghề.
                </p>
                <div className="flex flex-wrap gap-4 pt-2">
                  <a
                    href="#booking"
                    className="bg-primary hover:bg-secondary text-white font-semibold px-8 py-3.5 rounded-full shadow-lg transition-all duration-300 transform hover:-translate-y-0.5"
                  >
                    Đặt lịch ngay
                  </a>
                  <a
                    href="#loyalty"
                    className="bg-white/80 hover:bg-white text-dark font-semibold px-8 py-3.5 rounded-full shadow-sm border border-primary/20 transition-all duration-300"
                  >
                    Xem thẻ thành viên
                  </a>
                </div>
              </div>

              {/* Decorative Hero Visual Grid */}
              <div className="relative flex justify-center md:justify-end">
                <div className="absolute inset-0 bg-accent/20 rounded-full blur-3xl opacity-70 scale-75 -z-10"></div>
                <div className="w-[340px] h-[340px] md:w-[400px] md:h-[400px] rounded-full border-2 border-dashed border-primary/20 flex items-center justify-center p-6 bg-white/30 backdrop-blur-sm">
                  <div className="w-full h-full rounded-full bg-gradient-to-br from-accent/50 to-primary/40 overflow-hidden relative shadow-2xl flex items-center justify-center p-8 text-center text-dark/70">
                    <div>
                      <Award size={48} className="mx-auto text-primary mb-4" />
                      <h3 className="font-serif text-2xl font-bold mb-2">Luxury Nail Art</h3>
                      <p className="text-xs text-[#7A5A57] max-w-xs">Mỗi tác phẩm vẽ móng là một câu chuyện nghệ thuật riêng của bạn.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* QUICK FEATURES SECTION */}
          <section className="py-12 bg-white border-y border-primary/10">
            <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
              <div className="flex flex-col items-center gap-2 p-4">
                <div className="h-12 w-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-2">
                  <Layers size={22} />
                </div>
                <h4 className="font-semibold text-lg">Sơn Gel Nhập Khẩu</h4>
                <p className="text-xs text-[#7A5A57]">Bền đẹp trên 4 tuần, an toàn tuyệt đối cho móng tự nhiên.</p>
              </div>
              <div className="flex flex-col items-center gap-2 p-4">
                <div className="h-12 w-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-2">
                  <Star size={22} />
                </div>
                <h4 className="font-semibold text-lg">Nghệ Sĩ Lành Nghề</h4>
                <p className="text-xs text-[#7A5A57]">Đội ngũ thợ nail với gu thẩm mỹ tinh tế và khéo léo.</p>
              </div>
              <div className="flex flex-col items-center gap-2 p-4">
                <div className="h-12 w-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-2">
                  <Gift size={22} />
                </div>
                <h4 className="font-semibold text-lg">Tích Điểm Hạng VIP</h4>
                <p className="text-xs text-[#7A5A57]">Tích điểm tự động đổi quà tặng và ưu đãi hấp dẫn.</p>
              </div>
            </div>
          </section>

          {/* SERVICES CATALOG */}
          <section id="services" className="py-20 max-w-6xl mx-auto px-4">
            <div className="text-center max-w-xl mx-auto mb-16 flex flex-col gap-3">
              <span className="text-xs uppercase tracking-widest text-primary font-bold">Catalog dịch vụ</span>
              <h2 className="font-serif text-3xl md:text-4xl font-bold text-dark">Dịch vụ nổi bật tại Nail Labor</h2>
              <div className="h-[2px] w-20 bg-primary mx-auto my-2"></div>
              <p className="text-sm text-[#7A5A57]">Danh mục dịch vụ chăm sóc móng chuyên sâu và tạo hình nghệ thuật đa dạng.</p>
            </div>

            {loadingData ? (
              <div className="text-center py-12">
                <RefreshCw className="animate-spin text-primary mx-auto mb-4" size={32} />
                <span className="text-sm">Đang tải danh sách dịch vụ...</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {services.map((srv) => (
                  <div key={srv.id} className="bg-white rounded-2xl border border-primary/10 overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col h-full group">
                    <div className="h-48 bg-gradient-to-br from-accent/30 to-primary/20 flex items-center justify-center p-6 text-center border-b border-primary/5 relative">
                      <Sparkles className="absolute top-4 right-4 text-primary/30 group-hover:scale-125 transition-transform duration-300" size={20} />
                      <span className="font-serif text-xl font-bold tracking-wide text-dark/70">{srv.name}</span>
                    </div>
                    <div className="p-6 flex flex-col flex-1 gap-4">
                      <div className="flex items-center justify-between">
                        <span className="text-primary font-bold text-lg">{formatPrice(srv.price)}</span>
                        <span className="text-xs text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full flex items-center gap-1">
                          <Clock size={12} />
                          {srv.duration} phút
                        </span>
                      </div>
                      <p className="text-xs text-[#7A5A57] leading-relaxed flex-1">
                        {srv.description || "Dịch vụ chăm sóc móng tiêu chuẩn cao cấp giúp phục hồi và làm đẹp cho đôi bàn tay của bạn."}
                      </p>
                      <a
                        href="#booking"
                        onClick={() => {
                          setSelServiceId(srv.id);
                          setBookingStep(2); // Jump to step 2 directly
                        }}
                        className="bg-primary/10 hover:bg-primary hover:text-white text-primary text-xs font-semibold py-2.5 rounded-xl text-center transition-all duration-300 mt-2 block"
                      >
                        Chọn & Đặt Lịch
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* STAFF SECTION */}
          <section className="py-20 bg-white border-t border-primary/10">
            <div className="max-w-6xl mx-auto px-4">
              <div className="text-center max-w-xl mx-auto mb-16 flex flex-col gap-3">
                <span className="text-xs uppercase tracking-widest text-primary font-bold">Nghệ sĩ của chúng tôi</span>
                <h2 className="font-serif text-3xl md:text-4xl font-bold text-dark">Đội ngũ kỹ thuật viên</h2>
                <div className="h-[2px] w-20 bg-primary mx-auto my-2"></div>
                <p className="text-sm text-[#7A5A57]">Đội ngũ thợ lành nghề với đôi bàn tay tài hoa giúp thiết kế mẫu móng hoàn mỹ nhất.</p>
              </div>

              {loadingData ? (
                <div className="text-center py-12">
                  <RefreshCw className="animate-spin text-primary mx-auto mb-4" size={32} />
                  <span className="text-sm">Đang tải danh sách nhân viên...</span>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
                  {staffList.map((stf) => (
                    <div key={stf.id} className="bg-[#FFF9F9] rounded-2xl border border-primary/10 p-6 text-center hover:shadow-md transition-all duration-300 flex flex-col items-center">
                      <div className="h-16 w-16 bg-primary rounded-full flex items-center justify-center text-white text-xl font-bold shadow-inner mb-4">
                        {stf.name.split(" ").slice(-1)[0][0]}
                      </div>
                      <h3 className="font-semibold text-lg text-dark">{stf.name}</h3>
                      <span className="text-xs text-primary font-medium mt-1">{stf.roleDescription || "Kỹ thuật viên móng"}</span>
                      <div className="flex items-center gap-1 justify-center mt-3 bg-white px-3 py-1 rounded-full border border-primary/10">
                        <Star size={12} className="text-yellow-400 fill-yellow-400" />
                        <span className="text-xs font-bold">{stf.rating.toFixed(1)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* BOOKING WIZARD SECTION */}
          <section id="booking" className="py-24 max-w-4xl mx-auto px-4 scroll-mt-24">
            <div className="bg-white rounded-3xl border border-primary/10 p-8 md:p-12 shadow-md relative overflow-hidden">
              <div className="absolute top-0 right-0 h-40 w-40 bg-accent/20 rounded-full blur-3xl -z-10"></div>
              
              <div className="text-center mb-10">
                <span className="text-xs uppercase tracking-widest text-primary font-bold">Đặt lịch trực tuyến</span>
                <h2 className="font-serif text-3xl font-bold text-dark mt-1">Lên lịch hẹn làm đẹp</h2>
                <p className="text-xs text-[#7A5A57] mt-2">Dành ra 2 phút để đặt trước khung giờ làm móng ưng ý.</p>
              </div>

              {/* Progress Indicator */}
              <div className="flex items-center justify-between max-w-md mx-auto mb-10">
                {[1, 2, 3, 4].map((s) => (
                  <React.Fragment key={s}>
                    <div className="flex flex-col items-center">
                      <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                        bookingStep === s 
                          ? "bg-primary text-white scale-110 shadow-md ring-4 ring-primary/20" 
                          : bookingStep > s 
                            ? "bg-dark text-white" 
                            : "bg-slate-100 text-[#7A5A57]"
                      }`}>
                        {bookingStep > s ? <Check size={14} /> : s}
                      </div>
                      <span className="text-[10px] mt-1 font-semibold text-[#7A5A57]">
                        {s === 1 ? "Dịch vụ" : s === 2 ? "Chọn thợ" : s === 3 ? "Thời gian" : "Thông tin"}
                      </span>
                    </div>
                    {s < 4 && <div className={`flex-1 h-[2px] mx-2 -mt-4 transition-colors duration-300 ${bookingStep > s ? "bg-dark" : "bg-slate-100"}`} />}
                  </React.Fragment>
                ))}
              </div>

              {/* Wizard Content */}
              <form onSubmit={handleBookingSubmit} className="space-y-6">
                
                {/* Step 1: Service Selection */}
                {bookingStep === 1 && (
                  <div className="space-y-4 animate-fade-in">
                    <h3 className="font-serif text-lg font-bold text-dark mb-2">1. Lựa chọn dịch vụ làm đẹp</h3>
                    {loadingData ? (
                      <div className="text-center py-6">Đang tải danh sách dịch vụ...</div>
                    ) : (
                      <div className="grid grid-cols-1 gap-3 max-h-80 overflow-y-auto pr-2">
                        {services.map((srv) => (
                          <label
                            key={srv.id}
                            className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 hover:border-primary/50 ${
                              selServiceId === srv.id 
                                ? "bg-primary/5 border-primary" 
                                : "border-slate-100 bg-[#FFF9F9]/20"
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <input
                                type="radio"
                                name="service"
                                value={srv.id}
                                checked={selServiceId === srv.id}
                                onChange={() => setSelServiceId(srv.id)}
                                className="text-primary focus:ring-primary h-4 w-4"
                              />
                              <div>
                                <span className="font-semibold text-sm block">{srv.name}</span>
                                <span className="text-xs text-[#7A5A57]">{srv.duration} phút</span>
                              </div>
                            </div>
                            <span className="text-primary font-bold text-sm">{formatPrice(srv.price)}</span>
                          </label>
                        ))}
                      </div>
                    )}
                    <div className="flex justify-end pt-4">
                      <button
                        type="button"
                        onClick={() => {
                          if (!selServiceId) {
                            alert("Vui lòng chọn một dịch vụ trước khi tiếp tục!");
                            return;
                          }
                          setBookingStep(2);
                        }}
                        className="bg-primary hover:bg-secondary text-white text-xs font-semibold px-6 py-2.5 rounded-full shadow-md"
                      >
                        Tiếp Tục
                      </button>
                    </div>
                  </div>
                )}

                {/* Step 2: Staff Selection */}
                {bookingStep === 2 && (
                  <div className="space-y-4 animate-fade-in">
                    <h3 className="font-serif text-lg font-bold text-dark mb-2">2. Chọn thợ làm móng mong muốn</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-2">
                      <label
                        className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 hover:border-primary/50 ${
                          selStaffId === "auto" 
                            ? "bg-primary/5 border-primary" 
                            : "border-slate-100"
                        }`}
                      >
                        <input
                          type="radio"
                          name="staff"
                          value="auto"
                          checked={selStaffId === "auto"}
                          onChange={() => setSelStaffId("auto")}
                          className="text-primary focus:ring-primary h-4 w-4"
                        />
                        <div className="h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                          <UserIcon size={18} />
                        </div>
                        <div>
                          <span className="font-semibold text-sm block">Chọn tự động</span>
                          <span className="text-xs text-[#7A5A57]">Thợ trống lịch phù hợp nhất</span>
                        </div>
                      </label>

                      {staffList.map((stf) => (
                        <label
                          key={stf.id}
                          className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 hover:border-primary/50 ${
                            selStaffId === stf.id 
                              ? "bg-primary/5 border-primary" 
                              : "border-slate-100"
                          }`}
                        >
                          <input
                            type="radio"
                            name="staff"
                            value={stf.id}
                            checked={selStaffId === stf.id}
                            onChange={() => setSelStaffId(stf.id)}
                            className="text-primary focus:ring-primary h-4 w-4"
                          />
                          <div className="h-10 w-10 bg-primary rounded-full flex items-center justify-center text-white text-sm font-bold">
                            {stf.name[0]}
                          </div>
                          <div>
                            <span className="font-semibold text-sm block">{stf.name}</span>
                            <span className="text-xs text-[#7A5A57] flex items-center gap-1">
                              <Star size={10} className="text-yellow-400 fill-yellow-400" />
                              {stf.rating.toFixed(1)} - {stf.roleDescription || "Thợ nail"}
                            </span>
                          </div>
                        </label>
                      ))}
                    </div>
                    <div className="flex justify-between pt-4">
                      <button
                        type="button"
                        onClick={() => setBookingStep(1)}
                        className="text-xs font-semibold text-[#7A5A57] px-6 py-2.5 rounded-full border border-primary/20"
                      >
                        Quay lại
                      </button>
                      <button
                        type="button"
                        onClick={() => setBookingStep(3)}
                        className="bg-primary hover:bg-secondary text-white text-xs font-semibold px-6 py-2.5 rounded-full shadow-md"
                      >
                        Tiếp Tục
                      </button>
                    </div>
                  </div>
                )}

                {/* Step 3: Date & Time Selection */}
                {bookingStep === 3 && (
                  <div className="space-y-4 animate-fade-in">
                    <h3 className="font-serif text-lg font-bold text-dark mb-2">3. Chọn ngày và khung giờ hẹn</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="flex flex-col gap-2">
                        <label className="text-xs font-bold text-[#7A5A57]">Chọn ngày làm móng</label>
                        <div className="relative">
                          <input
                            type="date"
                            value={bookingDate}
                            onChange={(e) => setBookingDate(e.target.value)}
                            min={new Date().toISOString().split("T")[0]}
                            className="w-full bg-[#FFF9F9]/30 border border-primary/20 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-2">
                        <label className="text-xs font-bold text-[#7A5A57]">Chọn giờ làm móng</label>
                        <div className="grid grid-cols-3 gap-2">
                          {timeSlots.map((time) => (
                            <button
                              key={time}
                              type="button"
                              onClick={() => setBookingTime(time)}
                              className={`p-2.5 text-xs font-semibold rounded-lg border transition-all duration-200 ${
                                bookingTime === time 
                                  ? "bg-primary text-white border-primary shadow-sm" 
                                  : "bg-white border-primary/10 hover:border-primary/45 text-dark"
                              }`}
                            >
                              {time}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex justify-between pt-4">
                      <button
                        type="button"
                        onClick={() => setBookingStep(2)}
                        className="text-xs font-semibold text-[#7A5A57] px-6 py-2.5 rounded-full border border-primary/20"
                      >
                        Quay lại
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!bookingDate || !bookingTime) {
                            alert("Vui lòng lựa chọn ngày và giờ hẹn cụ thể!");
                            return;
                          }
                          setBookingStep(4);
                        }}
                        className="bg-primary hover:bg-secondary text-white text-xs font-semibold px-6 py-2.5 rounded-full shadow-md"
                      >
                        Tiếp Tục
                      </button>
                    </div>
                  </div>
                )}

                {/* Step 4: Personal Info */}
                {bookingStep === 4 && (
                  <div className="space-y-4 animate-fade-in">
                    <h3 className="font-serif text-lg font-bold text-dark mb-2">4. Nhập thông tin liên hệ của bạn</h3>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="flex flex-col gap-2">
                        <label className="text-xs font-bold text-[#7A5A57] flex items-center gap-1.5">
                          <UserIcon size={12} /> Họ và Tên *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Ví dụ: Nguyễn Khánh Vy"
                          value={custName}
                          onChange={(e) => setCustName(e.target.value)}
                          className="bg-[#FFF9F9]/30 border border-primary/20 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className="text-xs font-bold text-[#7A5A57] flex items-center gap-1.5">
                          <Mail size={12} /> Địa chỉ Email *
                        </label>
                        <input
                          type="email"
                          required
                          placeholder="email@example.com"
                          value={custEmail}
                          onChange={(e) => setCustEmail(e.target.value)}
                          className="bg-[#FFF9F9]/30 border border-primary/20 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold text-[#7A5A57]">Ghi chú thêm (yêu cầu riêng, v.v.)</label>
                      <textarea
                        rows={3}
                        placeholder="Có thể bỏ trống ghi chú nếu không có nhu cầu thêm..."
                        value={custNote}
                        onChange={(e) => setCustNote(e.target.value)}
                        className="bg-[#FFF9F9]/30 border border-primary/20 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                      />
                    </div>

                    {/* Booking summary before confirm */}
                    <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10 mt-4 flex flex-col gap-2">
                      <span className="text-xs font-bold text-[#7A5A57] uppercase tracking-wider">Tóm tắt lịch hẹn</span>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                        <div>Dịch vụ: <span className="font-bold text-dark">{services.find(s=>s.id===selServiceId)?.name}</span></div>
                        <div>Giá tiền: <span className="font-bold text-primary">{formatPrice(services.find(s=>s.id===selServiceId)?.price || 0)}</span></div>
                        <div>Nhân viên: <span className="font-bold text-dark">{selStaffId === "auto" ? "Thợ tự động" : staffList.find(s=>s.id===selStaffId)?.name}</span></div>
                        <div>Thời gian: <span className="font-bold text-dark">{bookingTime} ngày {bookingDate.split("-").reverse().join("/")}</span></div>
                      </div>
                    </div>

                    <div className="flex justify-between pt-4">
                      <button
                        type="button"
                        onClick={() => setBookingStep(3)}
                        className="text-xs font-semibold text-[#7A5A57] px-6 py-2.5 rounded-full border border-primary/20"
                      >
                        Quay lại
                      </button>
                      <button
                        type="submit"
                        disabled={submittingBooking}
                        className="bg-primary hover:bg-secondary disabled:bg-slate-400 text-white text-xs font-semibold px-8 py-2.5 rounded-full shadow-md flex items-center gap-2"
                      >
                        {submittingBooking ? "Đang xử lý..." : "Xác Nhận Đặt Lịch"}
                      </button>
                    </div>
                  </div>
                )}

                {/* Step 5: Success screen */}
                {bookingStep === 5 && bookingResult && (
                  <div className="space-y-6 text-center py-6 animate-fade-in">
                    <div className="h-16 w-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
                      <CheckCircle size={36} />
                    </div>
                    <div>
                      <h3 className="font-serif text-2xl font-bold text-dark">Đặt lịch thành công!</h3>
                      <p className="text-xs text-[#7A5A57] mt-1">Cảm ơn bạn đã lựa chọn dịch vụ của chúng tôi.</p>
                    </div>

                    <div className="max-w-md mx-auto p-6 rounded-2xl bg-slate-50 border border-slate-200 text-left text-xs space-y-3 shadow-inner">
                      <div className="flex justify-between border-b border-slate-200 pb-2">
                        <span className="font-bold text-slate-500">Mã lịch hẹn:</span>
                        <span className="font-mono font-bold text-dark">{bookingResult.id.substring(0, 8).toUpperCase()}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <span className="block text-slate-500 font-medium">Khách hàng:</span>
                          <span className="font-semibold">{bookingResult.customer.name}</span>
                        </div>
                        <div>
                          <span className="block text-slate-500 font-medium">Dịch vụ:</span>
                          <span className="font-semibold">{bookingResult.service.name}</span>
                        </div>
                        <div>
                          <span className="block text-slate-500 font-medium">Thợ làm móng:</span>
                          <span className="font-semibold">{bookingResult.staff?.name || "Chọn tự động"}</span>
                        </div>
                        <div>
                          <span className="block text-slate-500 font-medium">Thời gian hẹn:</span>
                          <span className="font-semibold">{formatDateTime(bookingResult.dateTime)}</span>
                        </div>
                      </div>
                      <div className="border-t border-slate-200 pt-3">
                        <span className="block text-slate-500 font-medium">Chi phí:</span>
                        <span className="font-bold text-primary text-sm">{formatPrice(bookingResult.service.price)}</span>
                      </div>
                      <div className="text-[10px] text-[#7A5A57] italic">
                        * Điểm tích lũy VIP sẽ tự động được cộng sau khi bạn hoàn thành dịch vụ tại tiệm.
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setBookingStep(1)}
                      className="bg-primary hover:bg-secondary text-white text-xs font-semibold px-8 py-3 rounded-full shadow-md"
                    >
                      Đặt thêm lịch hẹn mới
                    </button>
                  </div>
                )}

              </form>
            </div>
          </section>

          {/* LOYALTY CARD CHECK SECTION */}
          <section id="loyalty" className="py-20 bg-white border-t border-primary/10">
            <div className="max-w-4xl mx-auto px-4">
              <div className="text-center max-w-xl mx-auto mb-16 flex flex-col gap-3">
                <span className="text-xs uppercase tracking-widest text-primary font-bold">Thành viên VIP</span>
                <h2 className="font-serif text-3xl font-bold text-dark">Tra cứu điểm & Hạng thành viên</h2>
                <div className="h-[2px] w-20 bg-primary mx-auto my-2"></div>
                <p className="text-sm text-[#7A5A57]">Nhập địa chỉ email của bạn để tra cứu điểm tích lũy và xem xếp hạng VIP.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                
                {/* Search Form Card */}
                <div className="bg-[#FFF9F9] rounded-2xl border border-primary/10 p-6 flex flex-col gap-4">
                  <span className="font-semibold text-sm">Nhập thông tin tài khoản</span>
                  <form onSubmit={handlePointsLookup} className="flex gap-2">
                    <input
                      type="email"
                      required
                      placeholder="email@example.com"
                      value={lookupEmail}
                      onChange={(e) => setLookupEmail(e.target.value)}
                      className="flex-1 bg-white border border-primary/20 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    <button
                      type="submit"
                      disabled={lookupLoading}
                      className="bg-primary hover:bg-secondary text-white text-xs font-semibold px-6 py-3 rounded-xl shadow-md disabled:bg-slate-400"
                    >
                      {lookupLoading ? "Đang tra..." : "Tra Cứu"}
                    </button>
                  </form>

                  {lookupError && (
                    <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 text-red-700 text-xs border border-red-200">
                      <AlertCircle size={14} className="shrink-0" />
                      <span>{lookupError}</span>
                    </div>
                  )}

                  <div className="p-4 bg-primary/5 rounded-xl text-xs space-y-2 text-[#7A5A57]">
                    <h4 className="font-bold text-dark">Quy chế tích điểm thành viên:</h4>
                    <ul className="list-disc pl-4 space-y-1">
                      <li>Tích lũy 1 điểm cho mỗi 10,000đ khi hoàn thành dịch vụ làm đẹp.</li>
                      <li>Hạng Bạc (100 điểm+): Nhận ưu đãi 5% cho tất cả hóa đơn.</li>
                      <li>Hạng Vàng (300 điểm+): Nhận ưu đãi 10% và miễn phí đồ uống.</li>
                      <li>Hạng Kim Cương (500 điểm+): Nhận ưu đãi 15% và được ưu tiên chọn thợ hàng đầu.</li>
                    </ul>
                  </div>
                </div>

                {/* VIP CARD DISPLAY */}
                <div className="flex flex-col gap-6">
                  {lookupResult ? (
                    <div className="space-y-6 animate-fade-in">
                      
                      {/* VIP Card Representation */}
                      <div className={`w-full p-6 rounded-3xl bg-gradient-to-br ${getMembershipTier(lookupResult.points).color} text-white shadow-xl flex flex-col justify-between h-48 relative overflow-hidden`}>
                        <div className="absolute -right-10 -bottom-10 h-32 w-32 bg-white/10 rounded-full blur-xl"></div>
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[10px] tracking-widest uppercase opacity-75 font-semibold">Nail Labor Member Card</span>
                            <h3 className="font-serif text-lg font-bold tracking-wide mt-1">{lookupResult.name.toUpperCase()}</h3>
                          </div>
                          <span className="bg-white/20 text-xs font-bold px-3 py-1 rounded-full">{getMembershipTier(lookupResult.points).name}</span>
                        </div>

                        <div className="flex justify-between items-end mt-8">
                          <div className="flex flex-col">
                            <span className="text-[9px] opacity-75">TỔNG ĐIỂM TÍCH LŨY</span>
                            <span className="text-2xl font-bold font-serif">{lookupResult.points} Điểm</span>
                          </div>
                          <span className="text-[10px] font-mono tracking-widest bg-black/10 px-2.5 py-1 rounded">NL-{lookupResult.id.substring(0, 8).toUpperCase()}</span>
                        </div>
                      </div>

                      {/* Transaction Logs */}
                      <div className="bg-white rounded-2xl border border-primary/10 p-5 flex flex-col gap-3">
                        <span className="font-semibold text-xs text-dark border-b border-primary/10 pb-2 block">Lịch sử tích lũy & giao dịch</span>
                        {lookupResult.pointTransactions && lookupResult.pointTransactions.length > 0 ? (
                          <div className="max-h-40 overflow-y-auto space-y-2 pr-1">
                            {lookupResult.pointTransactions.map((tx) => (
                              <div key={tx.id} className="flex justify-between items-center text-xs p-2 bg-[#FFF9F9]/40 rounded-lg">
                                <div>
                                  <span className="font-semibold text-dark block">{tx.description}</span>
                                  <span className="text-[10px] text-slate-400">{new Date(tx.createdAt).toLocaleDateString("vi-VN")}</span>
                                </div>
                                <span className={`font-bold ${tx.points > 0 ? "text-green-600" : "text-red-600"}`}>
                                  {tx.points > 0 ? `+${tx.points}` : tx.points}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center text-xs text-slate-400 py-6">Chưa có lịch sử giao dịch điểm.</div>
                        )}
                      </div>

                    </div>
                  ) : (
                    // Default Mock View before lookup
                    <div className="w-full p-6 rounded-3xl bg-gradient-to-br from-slate-400 to-slate-600 text-white shadow-lg flex flex-col justify-between h-48 opacity-60">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-[10px] tracking-widest uppercase opacity-75">Nail Labor Member Card</span>
                          <h3 className="font-serif text-lg font-bold tracking-wide mt-1">HỌ VÀ TÊN KHÁCH HÀNG</h3>
                        </div>
                        <span className="bg-white/20 text-xs font-bold px-3 py-1 rounded-full">Hạng thành viên</span>
                      </div>
                      <div className="flex justify-between items-end">
                        <div className="flex flex-col">
                          <span className="text-[9px] opacity-75">TỔNG ĐIỂM TÍCH LŨY</span>
                          <span className="text-2xl font-bold font-serif">--- Điểm</span>
                        </div>
                        <span className="text-[10px] font-mono tracking-widest bg-black/10 px-2.5 py-1 rounded">NL-XXXXXXXX</span>
                      </div>
                    </div>
                  )}
                </div>

              </div>
            </div>
          </section>

        </div>
      ) : (
        /* RENDER VIEW: ADMIN DASHBOARD */
        <div className="max-w-6xl mx-auto px-4 py-12 animate-fade-in">
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-primary/10 pb-6 mb-8">
            <div>
              <h1 className="font-serif text-3xl font-bold text-dark">Bảng Điều Khiển Quản Trị</h1>
              <p className="text-xs text-[#7A5A57] mt-1">Quản lý lịch hẹn đặt trước, danh sách dịch vụ spa và thợ làm móng.</p>
            </div>
            
            {/* Dashboard Tabs Switch */}
            <div className="flex bg-white p-1 rounded-xl border border-primary/10 shadow-sm">
              <button
                onClick={() => setAdminTab("bookings")}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-200 flex items-center gap-1.5 ${
                  adminTab === "bookings" ? "bg-dark text-white shadow" : "text-[#7A5A57] hover:text-dark"
                }`}
              >
                <Calendar size={13} />
                Lịch Hẹn
              </button>
              <button
                onClick={() => setAdminTab("services")}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-200 flex items-center gap-1.5 ${
                  adminTab === "services" ? "bg-dark text-white shadow" : "text-[#7A5A57] hover:text-dark"
                }`}
              >
                <Layers size={13} />
                Dịch Vụ
              </button>
              <button
                onClick={() => setAdminTab("staff")}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-200 flex items-center gap-1.5 ${
                  adminTab === "staff" ? "bg-dark text-white shadow" : "text-[#7A5A57] hover:text-dark"
                }`}
              >
                <UserIcon size={13} />
                Thợ Nail
              </button>
            </div>
          </div>

          {/* TAB CONTENT: BOOKINGS LIST */}
          {adminTab === "bookings" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-dark flex items-center gap-2">
                  <Calendar size={16} className="text-primary" />
                  Danh sách lịch đặt hẹn trực tuyến ({bookings.length})
                </span>
                <button
                  onClick={fetchBookingsList}
                  disabled={loadingBookings}
                  className="p-2 text-primary hover:text-secondary rounded-lg hover:bg-primary/5 transition-colors disabled:opacity-50"
                  title="Tải lại danh sách"
                >
                  <RefreshCw size={16} className={loadingBookings ? "animate-spin" : ""} />
                </button>
              </div>

              {loadingBookings ? (
                <div className="text-center py-12 bg-white rounded-2xl border border-primary/10">
                  <RefreshCw className="animate-spin text-primary mx-auto mb-2" size={24} />
                  <span className="text-xs">Đang tải lịch hẹn...</span>
                </div>
              ) : bookings.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-2xl border border-primary/10 text-slate-400 text-xs">
                  Chưa có khách hàng nào đặt lịch hẹn làm móng.
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-primary/10 overflow-hidden shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead>
                        <tr className="bg-[#FFF9F9] border-b border-primary/10 text-[#7A5A57] font-bold">
                          <th className="p-4">Mã lịch</th>
                          <th className="p-4">Khách hàng</th>
                          <th className="p-4">Dịch vụ</th>
                          <th className="p-4">Thợ móng</th>
                          <th className="p-4">Thời gian</th>
                          <th className="p-4">Trạng thái</th>
                          <th className="p-4 text-right">Thao tác</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-primary/5">
                        {bookings.map((bk) => (
                          <tr key={bk.id} className="hover:bg-slate-50 transition-colors">
                            <td className="p-4 font-mono font-bold text-dark">{bk.id.substring(0, 6).toUpperCase()}</td>
                            <td className="p-4">
                              <span className="font-semibold block text-dark">{bk.customer.name}</span>
                              <span className="text-[10px] text-slate-500 block">{bk.customer.email}</span>
                            </td>
                            <td className="p-4 font-medium text-dark">{bk.service.name}</td>
                            <td className="p-4 font-medium">{bk.staff?.name || <span className="text-slate-400 italic">Chọn tự động</span>}</td>
                            <td className="p-4 font-semibold text-slate-600">{formatDateTime(bk.dateTime)}</td>
                            <td className="p-4">
                              <span className={`px-2 py-1 rounded-full text-[9px] font-bold ${
                                bk.status === "PENDING" 
                                  ? "bg-amber-100 text-amber-800" 
                                  : bk.status === "CONFIRMED" 
                                    ? "bg-blue-100 text-blue-800" 
                                    : bk.status === "COMPLETED" 
                                      ? "bg-green-100 text-green-800" 
                                      : "bg-red-100 text-red-800"
                              }`}>
                                {bk.status}
                              </span>
                            </td>
                            <td className="p-4 text-right flex items-center justify-end gap-1.5">
                              {bk.status === "PENDING" && (
                                <button
                                  onClick={() => handleUpdateStatus(bk.id, "CONFIRMED")}
                                  className="px-2 py-1 bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white rounded border border-blue-200 transition-colors font-semibold"
                                  title="Duyệt cuộc hẹn"
                                >
                                  Duyệt
                                </button>
                              )}
                              {bk.status !== "COMPLETED" && bk.status !== "CANCELLED" && (
                                <button
                                  onClick={() => handleUpdateStatus(bk.id, "COMPLETED")}
                                  className="px-2 py-1 bg-green-50 text-green-700 hover:bg-green-600 hover:text-white rounded border border-green-200 transition-colors font-semibold"
                                  title="Hoàn thành làm móng (cộng điểm tích lũy)"
                                >
                                  Hoàn thành
                                </button>
                              )}
                              {bk.status !== "CANCELLED" && bk.status !== "COMPLETED" && (
                                <button
                                  onClick={() => handleUpdateStatus(bk.id, "CANCELLED")}
                                  className="p-1 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white rounded border border-red-100 transition-colors"
                                  title="Hủy lịch"
                                >
                                  <X size={13} />
                                </button>
                              )}
                              <button
                                onClick={() => handleDeleteBooking(bk.id)}
                                className="p-1 bg-slate-100 text-slate-600 hover:bg-red-600 hover:text-white rounded transition-colors"
                                title="Xóa hồ sơ lịch hẹn"
                              >
                                <Trash2 size={13} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB CONTENT: MANAGE SERVICES */}
          {adminTab === "services" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              
              {/* Form Add Service */}
              <div className="bg-white rounded-2xl border border-primary/10 p-6 h-fit shadow-sm">
                <h3 className="font-serif text-lg font-bold text-dark mb-4 flex items-center gap-1.5">
                  <Plus size={18} className="text-primary" />
                  Thêm dịch vụ mới
                </h3>
                <form onSubmit={handleAddService} className="space-y-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-[#7A5A57]">Tên dịch vụ *</label>
                    <input
                      type="text"
                      required
                      placeholder="Sơn Gel, Vẽ móng nghệ thuật..."
                      value={srvName}
                      onChange={(e) => setSrvName(e.target.value)}
                      className="bg-[#FFF9F9]/20 border border-primary/20 rounded-xl p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-[#7A5A57]">Giá tiền (đ) *</label>
                      <input
                        type="number"
                        required
                        placeholder="150000"
                        value={srvPrice}
                        onChange={(e) => setSrvPrice(e.target.value)}
                        className="bg-[#FFF9F9]/20 border border-primary/20 rounded-xl p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-[#7A5A57]">Thời lượng (phút) *</label>
                      <input
                        type="number"
                        required
                        placeholder="45"
                        value={srvDuration}
                        onChange={(e) => setSrvDuration(e.target.value)}
                        className="bg-[#FFF9F9]/20 border border-primary/20 rounded-xl p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-[#7A5A57]">Mô tả ngắn</label>
                    <textarea
                      rows={3}
                      placeholder="Mô tả kỹ thuật sơn, chất liệu sơn..."
                      value={srvDesc}
                      onChange={(e) => setSrvDesc(e.target.value)}
                      className="bg-[#FFF9F9]/20 border border-primary/20 rounded-xl p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-primary hover:bg-secondary text-white text-xs font-semibold py-3 rounded-xl shadow-md transition-all duration-300"
                  >
                    Thêm Dịch Vụ
                  </button>
                </form>
              </div>

              {/* Service List Manager */}
              <div className="md:col-span-2 space-y-4">
                <span className="font-bold text-sm text-dark block">Dịch vụ hiện có ({services.length})</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {services.map((srv) => (
                    <div key={srv.id} className="bg-white rounded-xl border border-primary/10 p-4 shadow-sm flex flex-col justify-between gap-3 relative">
                      <div>
                        <span className="font-semibold text-sm text-dark block">{srv.name}</span>
                        <span className="text-[10px] text-slate-400 block mt-0.5">Thời gian: {srv.duration} phút</span>
                        <p className="text-[10px] text-[#7A5A57] mt-2 line-clamp-2 leading-relaxed">
                          {srv.description || "Không có mô tả chi tiết."}
                        </p>
                      </div>
                      <div className="flex items-center justify-between border-t border-primary/5 pt-3">
                        <span className="text-primary font-bold text-xs">{formatPrice(srv.price)}</span>
                        {/* We don't implement full delete service cascading to avoid schema errors during demo, but can be added */}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB CONTENT: MANAGE STAFF */}
          {adminTab === "staff" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              
              {/* Form Add Staff */}
              <div className="bg-white rounded-2xl border border-primary/10 p-6 h-fit shadow-sm">
                <h3 className="font-serif text-lg font-bold text-dark mb-4 flex items-center gap-1.5">
                  <Plus size={18} className="text-primary" />
                  Thêm nhân viên mới
                </h3>
                <form onSubmit={handleAddStaff} className="space-y-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-[#7A5A57]">Tên nhân viên *</label>
                    <input
                      type="text"
                      required
                      placeholder="Nguyễn Thị A..."
                      value={stfName}
                      onChange={(e) => setStfName(e.target.value)}
                      className="bg-[#FFF9F9]/20 border border-primary/20 rounded-xl p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-[#7A5A57]">Chuyên môn *</label>
                    <input
                      type="text"
                      required
                      placeholder="Chuyên Vẽ Móng Nghệ Thuật..."
                      value={stfRole}
                      onChange={(e) => setStfRole(e.target.value)}
                      className="bg-[#FFF9F9]/20 border border-primary/20 rounded-xl p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-[#7A5A57]">Đánh giá ban đầu</label>
                    <select
                      value={stfRating}
                      onChange={(e) => setStfRating(e.target.value)}
                      className="bg-[#FFF9F9]/20 border border-primary/20 rounded-xl p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <option value="5.0">5.0 (Xuất sắc)</option>
                      <option value="4.8">4.8 (Tốt)</option>
                      <option value="4.5">4.5 (Khá)</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-primary hover:bg-secondary text-white text-xs font-semibold py-3 rounded-xl shadow-md"
                  >
                    Thêm Nhân Viên
                  </button>
                </form>
              </div>

              {/* Staff List Manager */}
              <div className="md:col-span-2 space-y-4">
                <span className="font-bold text-sm text-dark block">Nhân viên hiện có ({staffList.length})</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {staffList.map((stf) => (
                    <div key={stf.id} className="bg-white rounded-xl border border-primary/10 p-4 shadow-sm flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-primary/10 text-primary rounded-full flex items-center justify-center text-xs font-bold">
                          {stf.name[0]}
                        </div>
                        <div>
                          <span className="font-semibold text-xs text-dark block">{stf.name}</span>
                          <span className="text-[10px] text-primary block mt-0.5">{stf.roleDescription || "Kỹ thuật viên móng"}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 bg-[#FFF9F9] px-2.5 py-1 rounded-full border border-primary/10">
                        <Star size={11} className="text-yellow-400 fill-yellow-400" />
                        <span className="text-[10px] font-bold">{stf.rating.toFixed(1)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

        </div>
      )}

      {/* FOOTER */}
      <footer className="mt-20 border-t border-primary/10 py-8 bg-white/50 text-center text-xs text-[#7A5A57]">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-serif font-bold tracking-wider text-dark">NAIL LABOR</span>
            <span className="text-[10px]">&copy; 2026. All rights reserved.</span>
          </div>
          <div className="flex gap-4">
            <a href="#" className="hover:text-primary transition-colors">Điều khoản dịch vụ</a>
            <a href="#" className="hover:text-primary transition-colors">Chính sách bảo mật</a>
            <a href="#" className="hover:text-primary transition-colors font-semibold flex items-center gap-1">
              Hotline: 0987.654.321
            </a>
          </div>
        </div>
      </footer>

    </div>
  );
}
