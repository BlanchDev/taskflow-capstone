export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(message: string, status: number, code: string = "API_ERROR") {
    super(message);

    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

const errorMessages = new Map([
  ["INVALID_ID", "Kayıt kimliği geçersiz."],
  ["INVALID_CREATOR", "Görevi oluşturan kişi proje üyesi olmalı."],
  ["INVALID_ASSIGNEE", "Göreve atanan kişi proje üyesi olmalı."],
  ["PROJECT_NOT_FOUND", "Proje bulunamadı."],
  ["TASK_NOT_FOUND", "Görev bulunamadı."],
  ["USER_NOT_FOUND", "Üye bulunamadı."],
  ["MEMBER_EXISTS", "Bu kişi zaten projenin üyesi."],
  ["EMAIL_EXISTS", "Bu e-posta adresi zaten kayıtlı."],
  [
    "NOT_FOUND",
    "Üye ekleme uç noktası çalışan API sürümünde yok. API sunucusunu güncel kodla yeniden başlatın.",
  ],
  ["VALIDATION_ERROR", "Formdaki bilgileri kontrol edip tekrar deneyin."],
  [
    "DEMO_MODE_WRITE_BLOCKED",
    "Canlı sunum ortamındaki verileri korumak amacıyla yazma işlemleri devre dışı bırakılmıştır.",
  ],
]);

export function apiErrorMessage(error: Error, fallback: string) {
  return error instanceof ApiError ? (errorMessages.get(error.code) ?? fallback) : fallback;
}
