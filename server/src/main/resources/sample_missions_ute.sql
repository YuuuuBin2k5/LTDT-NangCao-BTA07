-- ============================================================
-- SEED DATA: Missions around UTE (HCMC University of Technology and Education)
-- Area: Thu Duc, Ho Chi Minh City
-- Coordinates: ~10.85, ~106.77
-- ============================================================

-- 1. Clear existing mission data
-- We delete cart items first due to foreign key constraints
DELETE FROM mission_cart_items;
DELETE FROM missions;

-- 2. Ensure Mission Categories exist
-- We use ON CONFLICT to avoid duplicate key errors if names are unique, 
-- but here we just use fixed IDs for seed consistency if table is empty.
-- If the table uses serial IDs, we might want to truncate and restart identity.
TRUNCATE TABLE mission_categories RESTART IDENTITY CASCADE;

INSERT INTO mission_categories (id, name, icon, color) VALUES
(1, 'Ẩm thực', '🍜', '#FF6B6B'),
(2, 'Văn hóa', '🏛️', '#4D96FF'),
(3, 'Thiên nhiên', '🌿', '#6BCB77'),
(4, 'Giải trí', '🎉', '#FFD93D'),
(5, 'Mua sắm', '🛍️', '#9575CD');

-- 3. Insert Sample Missions around UTE
-- Locations include areas inside UTE, nearby cafes, and local attractions.

INSERT INTO missions (title, description, category_id, latitude, longitude, radius_meters, xp_reward, difficulty, badge_name) VALUES
-- Culinary (Category 1)
('Thử thách Bún đậu Mắm tôm', 'Thưởng thức mẹt bún đậu đậm chất Hà Nội ngay gần cổng UTE.', 1, 10.8504, 106.7725, 50, 60, 1, 'Gourmet_Beginner'),
('Cà phê học thuật', 'Ghé thăm quán cà phê yên tĩnh gần thư viện để ôn bài.', 1, 10.8492, 106.7718, 30, 40, 1, 'Studious_Caffeine'),
('Đặc sản Bún Bò Huế', 'Khám phá quán bún bò nổi tiếng tại đường Võ Văn Ngân.', 1, 10.8485, 106.7742, 50, 70, 2, 'Hue_Foodie'),
('Snack khuya UTE', 'Tìm món bánh tráng trộn ngon nhất quanh ký túc xá.', 1, 10.8520, 106.7705, 100, 50, 1, 'LateNight_Snack'),
('Trà sữa sinh viên', 'Check-in tại quán trà sữa "ruột" của dân cơ khí.', 1, 10.8498, 106.7730, 40, 45, 1, 'MilkTea_Lover'),

-- Culture (Category 2)
('Khám phá Nhà truyền thống', 'Tìm hiểu lịch sử hình thành và phát triển của trường UTE.', 2, 10.8508, 106.7720, 20, 100, 2, 'UTE_Historian'),
('Tượng đài Sư phạm Kỹ thuật', 'Check-in tại biểu tượng của trường ngay sảnh chính.', 2, 10.8500, 106.7715, 30, 50, 1, 'Campus_Icon'),
('Sảnh trung tâm Tòa A', 'Check-in tại sảnh trung tâm tòa nhà A - trái tim của UTE.', 2, 10.8502, 106.7718, 30, 60, 1, 'Main_Hall_UTE'),
('Thư viện Trung tâm', 'Mượn một cuốn sách về kỹ thuật và đọc tại chỗ.', 2, 10.8495, 106.7710, 40, 80, 2, 'Bookworm'),
('Hội quán Sáng tạo', 'Tham gia một buổi workshop kỹ thuật tại nhà thi đấu.', 2, 10.8512, 106.7735, 60, 120, 3, 'Innovator'),
('Làng Đại học Thuận An', 'Tham quan khu di tích văn hóa gần khu vực trường.', 2, 10.8550, 106.7800, 200, 150, 3, 'Culture_Explorer'),

-- Nature (Category 3)
('Công viên nội khu', 'Tìm một chỗ mát dưới gốc cây cổ thụ trong khuôn viên trường.', 3, 10.8505, 106.7712, 50, 40, 1, 'Nature_Lover'),
('Hồ nước thư giãn', 'Ngồi bên bờ hồ gần tòa nhà trung tâm để hít thở không khí.', 3, 10.8490, 106.7728, 30, 50, 1, 'Lake_Serenity'),
('Đường hoa giấy', 'Chụp ảnh cùng hàng hoa giấy nở rộ dọc lối đi.', 3, 10.8515, 106.7740, 40, 60, 1, 'Floral_Path'),
('Vườn ươm công nghệ', 'Ghé thăm khu vườn thí sinh học gần khoa Nông nghiệp.', 3, 10.8525, 106.7722, 50, 90, 2, 'Bio_Tech'),

-- Entertainment (Category 4)
('Sân bóng đá UTE', 'Xem một trận cầu hoặc tham gia tâng bóng cùng bạn bè.', 4, 10.8530, 106.7730, 100, 70, 2, 'Sports_Fan'),
('Game Center Gần Trường', 'Phá kỷ lục một trò chơi tại khu vui chơi giải trí lân cận.', 4, 10.8470, 106.7750, 80, 100, 2, 'Gaming_Master'),
('Rạp chiếu phim Thu Đức', 'Xem một bộ phim bom tấn cuối tuần cùng nhóm bạn.', 4, 10.8460, 106.7760, 150, 80, 1, 'Movie_Buff'),
('Bowling Challenge', 'Thử thách một trận bowling tại Vincom gần đó.', 4, 10.8450, 106.7770, 100, 110, 3, 'Bowling_Striker'),

-- Shopping (Category 5)
('Vincom Plaza Thủ Đức', 'Check-in tại trung tâm mua sắm lớn nhất khu vực.', 5, 10.8455, 106.7765, 100, 60, 1, 'Smart_Shopper'),
('Chợ truyền thống', 'Trải nghiệm mua sắm tại chợ địa phương gần trường.', 5, 10.8510, 106.7780, 150, 70, 2, 'Local_Market'),
('Cửa hàng tiện lợi 24/7', 'Mua một món đồ cần thiết trong đêm tại GS25 hoặc Circle K.', 5, 10.8490, 106.7735, 40, 30, 1, 'Quick_Buy');

-- 4. Re-stock original sequence if necessary (Postgres specific)
SELECT setval('mission_categories_id_seq', (SELECT MAX(id) FROM mission_categories));
SELECT setval('missions_id_seq', (SELECT MAX(id) FROM missions));
