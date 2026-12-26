// Keep brand and deployment settings in one place.
function getSiteUrl(): URL | undefined {
  const value = process.env.SITE_URL?.trim();
  if (!value) return undefined;

  const url = new URL(value);
  if (!["https:", "http:"].includes(url.protocol)) {
    throw new Error("SITE_URL must be an absolute HTTP(S) URL.");
  }
  return new URL(url.origin);
}

export const site = {
  name: "بالکن",
  title: "بالکن | سامانه مدیریت ساختمان و آپارتمان",
  description:
    "بالکن سامانهٔ مدیریت ساختمان و آپارتمان برای مدیران و ساکنان است. در نسخهٔ نمایشی بدون ثبت‌نام، فهرست واحدها و اطلاعیه‌های ساختمان را ببینید.",
  url: getSiteUrl(),
};
