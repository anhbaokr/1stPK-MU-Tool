// lang.js
const LANGS = {
  vi: {
    // --- Auth ---
    login: "Đăng nhập",
    logout: "Đăng xuất",
    username: "Tài khoản",
    password: "Mật khẩu",
    login_success: "Đăng nhập thành công!",
    login_fail: "Đăng nhập thất bại!",

    // --- Status & Error ---
    success: "Thành công",
    fail: "Thất bại",
    error: "Lỗi",
    loading: "Đang tải...",
    error_load_items: "Lỗi tải items",
    error_item_detail: "Không lấy được chi tiết",
    loading_detail: "⏳ Đang tải chi tiết...",

    // --- Items ---
    items: "Danh sách Item",
    no_items: "Không có item nào.",
    search: "Tìm kiếm Item",
    no_name: "Chưa có tên",
    bought: "Đã mua",
    vip_money: "VipMoney",
    credits: "Credits",

    // --- Buy flow ---
    confirm_code: "Nhập mã xác nhận:",
    code_wrong: "Bạn phải nhập đúng mã '1stPK-MU' mới mua được!",
    buy_success: "Mua thành công!",
    buy_fail: "Mua thất bại!",
    buy_vip: "Mua Free VipMoney",
    buy_cred: "Mua Free Credits",
    processing: "Đang xử lý...",

    // --- Character ---
    no_character: "Chưa có nhân vật",
    create_character_now: "Tạo nhân vật ngay",
    create_character: "Tạo nhân vật",
    char_create_success: "Tạo nhân vật thành công!",
    char_create_fail: "Tạo nhân vật thất bại!",
    warning_text: "Nếu chưa có nhân vật, bạn cần tạo ngay để tiếp tục. Hãy nhập tên hợp lệ (3–10 ký tự chữ/số) và chọn class phù hợp.",
    name_label: "Tên nhân vật",
    class_label: "Class",
    invalid_name: "Tên không hợp lệ (3–10 ký tự chữ/số).",
    creating: "Đang tạo nhân vật...",
    created_success: "Đã tạo nhân vật thành công!",
    create_fail: "Tạo nhân vật thất bại!",
    character_created_retry_buy: "Nhân vật đã tạo, hãy thử mua lại item.",

    // --- Register ---
    register_link_text: "Chưa có tài khoản? Đăng ký ngay",
    register: "Đăng ký",
    register_account: "Đăng ký tài khoản",
    register_success: "Đăng ký thành công!",
    register_fail: "Đăng ký thất bại!",
    goto_login: "Quay lại đăng nhập",
    loading_form: "Đang tải form đăng ký...",
    sending: "Đang gửi...",
    send_error: "Gửi dữ liệu lỗi!",
    cannot_load_register_form: "Không tải được form đăng ký",
    error_load_register_form: "Lỗi tải form đăng ký",
  },

  en: {
    // --- Auth ---
    login: "Login",
    logout: "Logout",
    username: "Username",
    password: "Password",
    login_success: "Login successful!",
    login_fail: "Login failed!",

    // --- Status & Error ---
    success: "Success",
    fail: "Fail",
    error: "Error",
    loading: "Loading...",
    error_load_items: "Error loading items",
    error_item_detail: "Cannot load item detail",
    loading_detail: "⏳ Loading detail...",

    // --- Items ---
    items: "Items List",
    no_items: "No items found.",
    search: "Search Item",
    no_name: "No name",
    bought: "Bought",
    vip_money: "VipMoney",
    credits: "Credits",

    // --- Buy flow ---
    confirm_code: "Enter confirmation code:",
    code_wrong: "You must enter '1stPK-MU' to purchase!",
    buy_success: "Purchase successful!",
    buy_fail: "Purchase failed!",
    buy_vip: "Buy Free VipMoney",
    buy_cred: "Buy Free Credits",
    processing: "Processing...",

    // --- Character ---
    no_character: "No character yet",
    create_character_now: "Create character now",
    create_character: "Create character",
    char_create_success: "Character created successfully!",
    char_create_fail: "Character creation failed!",
    warning_text: "If you don't have a character yet, you must create one now to continue. Enter a valid name (3–10 alphanumeric) and choose a class.",
    name_label: "Character Name",
    class_label: "Class",
    invalid_name: "Invalid name (3–10 alphanumeric).",
    creating: "Creating character...",
    created_success: "Character created successfully!",
    create_fail: "Character creation failed!",
    character_created_retry_buy: "Character created, please retry purchase.",

    // --- Register ---
    register_link_text: "No account? Register now",
    register: "Register",
    register_account: "Register account",
    register_success: "Register successful!",
    register_fail: "Register failed!",
    goto_login: "Back to login",
    loading_form: "Loading register form...",
    sending: "Sending...",
    send_error: "Send error!",
    cannot_load_register_form: "Cannot load register form",
    error_load_register_form: "Error loading register form",
  },
};

let currentLang = "vi";

function t(key) {
  return (LANGS[currentLang] && LANGS[currentLang][key]) || key;
}

function setLang(lang) {
  if (LANGS[lang]) currentLang = lang;
}

function getLang() {
  return currentLang;
}

module.exports = { LANGS, t, setLang, getLang };
