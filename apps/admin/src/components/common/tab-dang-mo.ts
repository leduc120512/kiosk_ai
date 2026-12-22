"use client";

import { createContext } from "react";

/** Nội dung bên trong một tab có đang được mở không. Tab khác vẫn giữ trong trang để không mất chỗ đang gõ, nên cần biết để không đưa nút lên đầu trang. */
export const TabDangMo = createContext(true);
