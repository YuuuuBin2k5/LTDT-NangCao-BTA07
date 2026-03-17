-- 1. Cấp khung frame-1-basic cho tất cả tài khoản (bỏ qua nếu đã có)
INSERT INTO user_avatar_frames (user_id, frame_id, is_selected, unlocked_at)
SELECT id, 'frame-1-basic', false, CURRENT_TIMESTAMP
FROM users
ON CONFLICT (user_id, frame_id) DO NOTHING;

-- 2. Tự động chọn khung frame-1-basic cho các tài khoản chưa có khung nào được chọn
WITH UsersWithoutSelectedFrame AS (
    SELECT u.id as user_id
    FROM users u
    LEFT JOIN user_avatar_frames uaf ON u.id = uaf.user_id AND uaf.is_selected = true
    WHERE uaf.frame_id IS NULL
)
UPDATE user_avatar_frames
SET is_selected = true
WHERE frame_id = 'frame-1-basic' 
  AND user_id IN (SELECT user_id FROM UsersWithoutSelectedFrame);
