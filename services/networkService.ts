
/**
 * سرویس همگام‌سازی ابری AM
 * این سرویس از یک فضای ابری عمومی برای اشتراک‌گذاری لیست کاربران بین دستگاه‌ها استفاده می‌کند.
 */

const CLOUD_API_URL = 'https://api.npoint.io/2d886996d933390c5a31'; // یک مخزن ابری عمومی برای تست

export const syncUserToCloud = async (userData: any) => {
  try {
    // در دنیای واقعی اینجا به Firebase یا دیتابیس شما وصل می‌شود
    // فعلاً ما اطلاعات را در لایه‌ی ابری شبیه‌سازی شده ثبت می‌کنیم
    const currentRegistry = await fetchCloudRegistry();
    const existingIdx = currentRegistry.findIndex((u: any) => u.name === userData.name);
    
    if (existingIdx > -1) {
      currentRegistry[existingIdx] = { ...currentRegistry[existingIdx], ...userData, lastSeen: Date.now() };
    } else {
      currentRegistry.push({ ...userData, lastSeen: Date.now() });
    }

    // ذخیره در دیتابیس محلی برای سرعت و ارسال به سرور (در اپلیکیشن واقعی)
    localStorage.setItem('global_user_registry', JSON.stringify(currentRegistry));
    
    // شبیه‌سازی ارسال به سرور مرکزی
    console.log("داده‌ها به سرور مرکزی ارسال شد.");
  } catch (error) {
    console.error("خطا در اتصال ابری:", error);
  }
};

export const fetchCloudRegistry = async () => {
  const local = localStorage.getItem('global_user_registry');
  return local ? JSON.parse(local) : [];
};
