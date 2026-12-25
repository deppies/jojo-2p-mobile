// Quay ngẫu nhiên cho máy (ComAI.js và phần máy trong moves/*.js) ở những chỗ hỏi lại mỗi khung hình.
// p là tỉ lệ mỗi khung hình ở 60fps; máy chạy 30 hay 120fps thì tự bù, nên mỗi giây máy ra chiêu như nhau.
let frames = 1; // từ lần nghĩ trước tới giờ dài bằng mấy khung hình 60fps

export const setFrames = (ms) => (frames = Math.max(0, Math.min(4, (ms * 60) / 1000)));

export const chance = (p) => Math.random() < 1 - (1 - Math.min(1, p)) ** frames;
