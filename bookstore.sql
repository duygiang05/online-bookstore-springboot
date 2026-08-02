-- MySQL dump 10.13  Distrib 8.0.43, for Win64 (x86_64)
--
-- Host: localhost    Database: online_bookstore_sb
-- ------------------------------------------------------
-- Server version	8.0.43

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `authors`
--

DROP TABLE IF EXISTS `authors`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `authors` (
  `id` int NOT NULL AUTO_INCREMENT,
  `bio` text,
  `name` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `authors`
--

LOCK TABLES `authors` WRITE;
/*!40000 ALTER TABLE `authors` DISABLE KEYS */;
INSERT INTO `authors` VALUES (1,'Nhà văn nổi tiếng với các tác phẩm dành cho tuổi học trò.','Nguyễn Nhật Ánh'),(2,'Tác giả, nhà thuyết trình người Mỹ, nổi tiếng với các cuốn sách phát triển bản thân.','Dale Carnegie'),(3,'Tiểu thuyết gia đại tài người Nhật Bản với phong cách hiện thực huyền ảo.','Haruki Murakami'),(4,'Tác giả ẩn danh người Việt, truyền cảm hứng và định hướng tư duy cho giới trẻ.','Tony Buổi Sáng'),(9,'Nữ nhà văn trinh thám tài ba người Anh, mệnh danh là Nữ hoàng trinh thám.','Agatha Christie'),(10,'Nữ biên kịch, nhà từ thiện và nhà văn người Anh, tác giả bộ truyện Harry Potter.','J.K. Rowling'),(11,'Nhà văn nổi tiếng của Việt Nam','Nam Cao');
/*!40000 ALTER TABLE `authors` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `books`
--

DROP TABLE IF EXISTS `books`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `books` (
  `id` int NOT NULL AUTO_INCREMENT,
  `description` text,
  `price` decimal(38,2) DEFAULT NULL,
  `quantity` int DEFAULT NULL,
  `title` varchar(255) DEFAULT NULL,
  `author_id` int DEFAULT NULL,
  `category_id` int DEFAULT NULL,
  `image_url` varchar(255) DEFAULT NULL,
  `published_date` date DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FKfjixh2vym2cvfj3ufxj91jem7` (`author_id`),
  KEY `FKleqa3hhc0uhfvurq6mil47xk0` (`category_id`),
  CONSTRAINT `FKfjixh2vym2cvfj3ufxj91jem7` FOREIGN KEY (`author_id`) REFERENCES `authors` (`id`),
  CONSTRAINT `FKleqa3hhc0uhfvurq6mil47xk0` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=60 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `books`
--

LOCK TABLES `books` WRITE;
/*!40000 ALTER TABLE `books` DISABLE KEYS */;
INSERT INTO `books` VALUES (1,'Cau chuyen tinh buon giua Ngan va Ha Lan.',110000.00,199,'Mat Biec',1,2,'uploads/9c9b3c4d-774f-4730-b979-5066af771f16_Screenshot 2026-01-05 214735.png','2022-07-14'),(2,'Chuyen tau quay nguoc thoi gian ve thoi au tho tinh nghich.',85000.00,118,'Cho Toi Xin Mot Ve Di Tuoi Tho',1,3,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','1991-10-11'),(3,'Cuon sach nghe thuat ung xu va thu phuc long nguoi kinh dien.',95000.00,172,'Dac Nhan Tam',2,2,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','1999-11-04'),(4,'Tac pham u sau dien ta su co don cua nguoi tre tai Nhat Ban.',150000.00,31,'Rung Na Uy',3,1,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2001-01-12'),(5,'Câu chuyện tình thanh xuân đầy tiếc nuối giữa Ngạn và Hà Lan.',110000.00,48,'Mắt Biếc',1,1,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2015-08-22'),(6,'Bộ truyện học trò gắn liền với tuổi thơ của nhiều thế hệ.',250000.00,25,'Kính Vạn Hoa',1,1,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2019-05-20'),(7,'Tác phẩm đưa người đọc quay trở lại những ký ức hồn nhiên thời thơ ấu.',850000.00,99,'Cho Tôi Xin Một Vé Đi Tuổi Thơ',1,1,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','1994-04-13'),(8,'Cuộc sống làng quê nghèo qua ánh mắt của những đứa trẻ.',125000.00,60,'Tôi Thấy Hoa Vàng Trên Cỏ Xanh',1,1,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2021-10-29'),(9,'Mối tình đầu thời sinh viên đầy mộng mơ và trăn trở.',95000.00,38,'Còn Chút Gì Để Nhớ',1,1,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2004-11-13'),(10,'Câu chuyện tình cảm hài hước, đáng yêu tuổi học trò.',99000.00,44,'Cô Gái Đến Từ Hôm Qua',1,1,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2001-09-21'),(11,'Tình bạn và tình mẫu tử thiêng liêng của nhóm bạn học sinh.',75000.00,21,'Bàn Có Năm Chỗ Ngồi',1,1,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2004-01-02'),(12,'Sự trưởng thành đầy thăng trầm và những bài học cuộc sống đầu đời.',88000.00,35,'Đi Qua Hoa Cúc',1,1,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','1991-12-29'),(13,'Câu chuyện lập nghiệp và tình yêu đầy hoài bão của người trẻ.',105000.00,55,'Trại Hoa Vàng',1,1,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','1990-10-20'),(14,'Tác phẩm nổi tiếng nhất của Murakami về sự cô đơn và lạc lối của tuổi trẻ.',155000.00,60,'Rừng Na Uy',3,2,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2020-11-20'),(15,'Hành trình kỳ ảo đan xen của cậu bé Kafka 15 tuổi.',185000.00,40,'Kafka Bên Bờ Biển',3,2,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2010-08-13'),(16,'Thế giới song song đầy bí ẩn giữa thực và ảo năm 1984.',140000.00,35,'1Q84 - Tập 1',3,2,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2000-05-29'),(17,'Tiếp tục hành trình tìm kiếm nhau của Tengo và Aomame.',140000.00,30,'1Q84 - Tập 2',3,2,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2013-01-20'),(18,'Phần kết cho thế giới kỳ lạ 1Q84.',160000.00,25,'1Q84 - Tập 3',3,2,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2008-05-03'),(19,'Ký ức về mối tình đầu và sự hoài niệm của tuổi trung niên.',120000.00,42,'Phía Nam Biên Giới, Phía Tây Mặt Trời',3,2,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2012-07-12'),(20,'Cuộc phiêu lưu mang đậm tính triết lý của một nhân viên quảng cáo.',145000.00,20,'Cuộc Săn Cừu Hoang',3,2,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2014-10-09'),(21,'Câu chuyện về những tâm hồn cô đơn xoay quanh nhau như những vệ tinh.',115000.00,38,'Người Tình Sputnik',3,2,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2013-06-01'),(22,'Cuốn sách nghệ thuật ứng xử kinh điển nhất mọi thời đại.',96000.00,200,'Đắc Nhân Tâm',2,3,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','1999-11-30'),(23,'Phương pháp giải tỏa lo lắng để tận hưởng cuộc sống trọn vẹn.',86000.00,150,'Quẳng Gánh Lo Đi Và Vui Sống',2,3,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2002-03-03'),(24,'Tập hợp những bài viết hài hước nhưng sâu sắc dành cho giới trẻ chuẩn bị vào đời.',79000.00,120,'Cà Phê Cùng Tony',4,3,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2021-02-06'),(25,'Cẩm nang rèn luyện nhân cách, kỹ năng và tư duy khởi nghiệp cho người trẻ.',88000.00,180,'Trên Đường Băng',4,3,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2010-06-08'),(26,'Bí quyết giúp tự tin giao tiếp và thuyết phục người nghe thành công.',110000.00,70,'Nghệ Thuật Nói Trước Công Chúng',2,3,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','1998-11-16'),(27,'Tổng hợp những nguyên lý giúp bạn đạt được mục tiêu trong cuộc sống.',92000.00,65,'Bí Quyết Thành Công',2,3,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2005-12-05'),(28,'Góc nhìn thực tế về lối sống và cách tư duy tích cực trong thời đại mới.',82000.00,90,'Thuận Theo Tự Nhiên',4,3,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2010-02-25'),(29,'Xây dựng tư duy tài chính vững chắc từ những bước cơ bản.',135000.00,80,'Tư Duy Triệu Phú',2,4,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2010-02-16'),(30,'Phương pháp quản trị và vận hành doanh nghiệp hiệu quả giảm thiểu rủi ro.',175000.00,50,'Khởi Nghiệp Tinh Gọn',4,4,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','1997-04-28'),(31,'Các kỹ năng chốt sale và xây dựng mối quan hệ bền vững với khách hàng.',145000.00,60,'Nghệ Thuật Bán Hàng Bậc Thầy',2,4,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','1999-01-31'),(32,'Cách định vị thương hiệu và chiếm lĩnh thị trường cạnh tranh.',190000.00,40,'Chiến Lược Kinh Doanh Dẫn Đầu',4,4,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2013-06-12'),(33,'Phương pháp lãnh đạo đội nhóm và tối ưu hóa năng suất làm việc.',165000.00,45,'Quản Trị Nhân Sự Thời Số',2,4,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2014-04-11'),(34,'Hướng dẫn phân tích thị trường và quản lý rủi ro danh mục đầu tư.',150000.00,75,'Đầu Tư Tài Chính Căn Bản',4,4,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2008-03-10'),(35,'Phát triển năng lực quản lý vĩ mô dành cho nhà điều hành hành nghiệp.',180000.00,35,'Bí Mật Tư Duy Lãnh Đạo',2,4,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2008-02-13'),(36,'Vụ án hóc búa nhất của thám tử lừng danh Hercule Poirot.',115000.00,85,'Án Mạng Trên Chuyến Tàu Tốc Hành Phương Đông',9,5,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','1993-03-01'),(37,'Cuốn tiểu thuyết trinh thám bán chạy nhất mọi thời đại về 10 người trên đảo hoang.',120000.00,110,'Và Rồi Ai Cũng Chết (Và Rồi Chẳng Còn Ai)',9,5,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2017-03-04'),(38,'Tội ác kinh hoàng ẩn giấu sâu trong khu lăng mộ cổ đại.',105000.00,45,'Vụ Án Mạng Nhà Khảo Cổ',9,5,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2017-10-23'),(39,'Kế hoạch sát hại hoàn hảo trên chuyến tàu du lịch sang trọng.',125000.00,70,'Án Mạng Trên Sông Nile',9,5,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2014-09-03'),(40,'Bí ẩn về một lời nguyền chết chóc trong dòng họ quý tộc.',98000.00,50,'Cái Chết Toàn Diện',9,5,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','1997-01-31'),(41,'Trò chơi đấu trí căng thẳng giữa thám tử và kẻ sát nhân hàng loạt.',110000.00,55,'Thảm Kịch Vòng Tròn',9,5,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2017-02-11'),(42,'Một bài hát cổ mang theo những điềm báo mạng sống đáng sợ.',95000.00,40,'Giai Điệu Chết Chóc',9,5,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2005-10-03'),(43,'Vụ án giết người trả thù sau 20 năm chôn giấu bí mật.',108000.00,30,'Mối Hận Thù Kéo Dài',9,5,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2020-04-15'),(44,'Tập 1: Mở đầu cuộc hành trình vào thế giới phép thuật Hogwarts.',145000.00,150,'Harry Potter và Hòn Đá Phù Thủy',10,6,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','1995-08-10'),(45,'Tập 2: Những mối đe dọa cổ xưa trỗi dậy tại trường học.',145000.00,130,'Harry Potter và Phòng Chứa Bí Mật',10,6,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','1992-11-16'),(46,'Tập 3: Sự xuất hiện của người chú đỡ đầu Sirius Black.',160000.00,120,'Harry Potter và Tên Tù Nhân Ngục Azkaban',10,6,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2020-06-01'),(47,'Tập 4: Giải đấu Tam Pháp Thuật đầy kịch tính và nguy hiểm.',220000.00,100,'Harry Potter và Chiếc Cốc Lửa',10,6,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2002-01-12'),(48,'Tập 5: Cuộc chiến ngầm chống lại sự trở lại của Chúa tể Hắc ám.',250000.00,95,'Harry Potter và Mệnh Lệnh Phượng Hoàng',10,6,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','1991-10-09'),(49,'Tập 6: Khám phá quá khứ của Voldemort và chuẩn bị cho trận chiến cuối.',210000.00,90,'Harry Potter và Hoàng Tử Lai',10,6,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','1995-08-12'),(50,'Tập 7: Trận chiến sinh tử cuối cùng phá hủy các Trường Sinh Linh Giá.',280000.00,104,'Harry Potter và Bảo Bối Tử Thần',10,6,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2012-09-30'),(51,'Sách giáo khoa tìm hiểu về hệ sinh thái sinh vật kỳ ảo trong thế giới phù thủy.',120000.00,60,'Sinh Vật Huyền Bí Và Nơi Tìm Ra Chúng',10,6,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2021-03-12'),(52,'Cuốn sách lịch sử thú vị về môn thể thao bay lượn trên chổi.',95000.00,50,'Quidditch Qua Các Thời Đại',10,6,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2012-01-08'),(53,'Tập truyện cổ tích giàu tính nhân văn dành cho trẻ em phù thủy.',110000.00,65,'Những Chuyện Kể Của Người Hát Rong Beedle',10,6,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2006-07-07'),(54,'Kịch bản phần hậu truyện về thế hệ tiếp theo của Harry Potter.',180000.00,70,'Harry Potter và Đứa Trẻ Bị Nguyền Rủa',10,6,'uploads/d082a2f0-220f-4be6-b8ed-335f4e3da88f_R.png','2006-07-07'),(55,'du lieu test',100000.00,2,'Tieng Anh 12',1,1,'uploads/03dc7923-3804-4156-a9d7-1dc84d27c812_505453204_1029717739367224_9003010559812373140_n.jpg','1990-03-03'),(56,'',20000.00,22,'Tieng anh 12',1,1,'uploads/8cac60a5-bdeb-453a-aad3-98988ad4153b_flcam.jpg','2007-01-05'),(57,'day la du lieu test',22222.00,22,'van hoc',1,1,'uploads/a3f7fb2b-da5e-4a2f-99b4-1e0759191751_avtFLASH.jpg','2008-11-04'),(58,NULL,22222.00,34,'toan',2,1,'uploads/b4b95bf0-3f6d-407a-af64-0d82f94b0d47_415683848_679535754385426_3332043533678717780_n.jpg','2000-04-29'),(59,'day la du lieu mo ta',22222.00,33,'tieng viet',2,1,'uploads/c411bd65-334d-4a98-bd0f-d94afd18c69c_flcam.jpg','2017-12-15');
/*!40000 ALTER TABLE `books` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cart_items`
--

DROP TABLE IF EXISTS `cart_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cart_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `created_at` datetime(6) NOT NULL,
  `quantity` int DEFAULT NULL,
  `book_id` int NOT NULL,
  `cart_id` int NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK32qkiv4vc2kioaiba3ksj9kdi` (`cart_id`,`book_id`),
  KEY `FKhiu1jw80o45wfiw5tgok1xpkl` (`book_id`),
  CONSTRAINT `FKhiu1jw80o45wfiw5tgok1xpkl` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`),
  CONSTRAINT `FKpcttvuq4mxppo8sxggjtn5i2c` FOREIGN KEY (`cart_id`) REFERENCES `carts` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=61 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cart_items`
--

LOCK TABLES `cart_items` WRITE;
/*!40000 ALTER TABLE `cart_items` DISABLE KEYS */;
INSERT INTO `cart_items` VALUES (11,'2026-05-11 08:00:00.000000',1,12,2),(12,'2026-05-12 09:30:00.000000',2,13,2),(13,'2026-05-13 11:20:00.000000',1,14,2),(14,'2026-05-14 13:40:00.000000',3,15,2),(15,'2026-05-15 15:50:00.000000',1,16,2),(16,'2026-05-16 17:10:00.000000',2,17,2),(17,'2026-05-17 19:25:00.000000',1,18,2),(18,'2026-05-18 20:00:00.000000',4,19,2),(19,'2026-05-19 22:10:00.000000',2,20,2),(20,'2026-05-20 07:45:00.000000',1,21,2),(21,'2026-05-21 08:50:00.000000',2,22,3),(22,'2026-05-22 10:15:00.000000',1,23,3),(23,'2026-05-23 12:30:00.000000',3,24,3),(24,'2026-05-24 14:00:00.000000',1,25,3),(25,'2026-05-25 16:20:00.000000',2,26,3),(26,'2026-05-26 18:10:00.000000',5,27,3),(27,'2026-05-27 19:40:00.000000',1,28,3),(28,'2026-05-28 21:00:00.000000',2,29,3),(29,'2026-05-29 22:30:00.000000',3,30,3),(30,'2026-05-30 09:00:00.000000',1,31,3),(46,'2026-07-30 21:59:39.776298',1,4,1),(57,'2026-08-01 23:33:41.836918',2,2,1),(58,'2026-08-02 11:07:43.588609',2,5,1),(59,'2026-08-02 16:12:18.430473',2,1,4);
/*!40000 ALTER TABLE `cart_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `carts`
--

DROP TABLE IF EXISTS `carts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `carts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK64t7ox312pqal3p7fg9o503c2` (`user_id`),
  CONSTRAINT `FKb5o626f86h46m4s7ms6ginnop` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `carts`
--

LOCK TABLES `carts` WRITE;
/*!40000 ALTER TABLE `carts` DISABLE KEYS */;
INSERT INTO `carts` VALUES (1,1),(2,2),(3,3),(4,15),(5,16),(6,18);
/*!40000 ALTER TABLE `carts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKt8o6pivur7nn124jehx7cygw5` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (4,'Kinh Doanh & Đầu Tư'),(2,'Kỹ Năng Sống & Kiến Thức'),(5,'Trinh Thám & Kinh Dị'),(7,'Truyện cười'),(3,'Truyện Ngắn & Tuổi Trẻ'),(1,'Văn Học Tiểu Thuyết'),(6,'Viễn Tưởng & Kỳ Ảo');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `favorites`
--

DROP TABLE IF EXISTS `favorites`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `favorites` (
  `id` int NOT NULL AUTO_INCREMENT,
  `created_at` datetime(6) NOT NULL,
  `book_id` int NOT NULL,
  `user_id` int NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKdj8u2xu5w2v2bp269hq2hl6et` (`user_id`,`book_id`),
  KEY `FKa6cfgr81tbdyhq61i1owech90` (`book_id`),
  CONSTRAINT `FKa6cfgr81tbdyhq61i1owech90` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`),
  CONSTRAINT `FKk7du8b8ewipawnnpg76d55fus` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=31 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `favorites`
--

LOCK TABLES `favorites` WRITE;
/*!40000 ALTER TABLE `favorites` DISABLE KEYS */;
INSERT INTO `favorites` VALUES (7,'2026-07-21 09:51:08.000000',18,2),(8,'2026-07-21 09:51:08.000000',29,2),(9,'2026-07-21 09:51:08.000000',33,2),(10,'2026-07-21 09:51:08.000000',50,2),(11,'2026-07-21 09:51:08.000000',2,3),(12,'2026-07-21 09:51:08.000000',15,3),(13,'2026-07-21 09:51:08.000000',21,3),(14,'2026-07-21 09:51:08.000000',40,3),(17,'2026-07-21 16:54:05.842732',36,2),(19,'2026-07-21 17:04:57.619988',2,2),(20,'2026-07-27 17:06:43.618941',50,1),(27,'2026-08-01 18:38:59.067705',1,1),(29,'2026-08-01 19:52:59.998700',2,18),(30,'2026-08-02 11:07:38.982853',5,1);
/*!40000 ALTER TABLE `favorites` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_items`
--

DROP TABLE IF EXISTS `order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `price` decimal(38,2) DEFAULT NULL,
  `quantity` int DEFAULT NULL,
  `book_id` int NOT NULL,
  `order_id` int NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_order_book` (`order_id`,`book_id`),
  UNIQUE KEY `UKdruq860civy3xrirn5ctr7wma` (`order_id`,`book_id`),
  KEY `fk_order_items_books` (`book_id`),
  CONSTRAINT `fk_order_items_books` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`),
  CONSTRAINT `FKbioxgbv59vetrxe0ejfubep1w` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=208 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_items`
--

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
INSERT INTO `order_items` VALUES (121,120000.00,2,1,1),(122,90000.00,1,3,1),(123,60000.00,2,4,1),(124,150000.00,1,5,2),(125,85000.00,2,6,2),(126,100000.00,1,7,2),(127,200000.00,2,8,3),(128,90000.00,2,9,3),(129,100000.00,1,10,3),(130,70000.00,3,11,4),(131,110000.00,1,12,4),(132,150000.00,1,13,4),(133,250000.00,2,14,5),(134,120000.00,1,15,5),(135,130000.00,1,16,5),(136,95000.00,2,17,6),(137,100000.00,2,18,6),(138,100000.00,1,19,6),(139,180000.00,2,20,7),(140,130000.00,2,21,7),(141,100000.00,1,22,7),(142,140000.00,1,23,8),(143,70000.00,2,24,8),(144,100000.00,1,25,8),(145,220000.00,3,26,9),(146,110000.00,2,27,9),(147,110000.00,1,28,9),(148,130000.00,2,29,10),(149,75000.00,2,30,10),(150,150000.00,1,31,10),(151,160000.00,2,32,11),(152,110000.00,1,33,11),(153,100000.00,1,34,11),(154,60000.00,3,35,12),(155,120000.00,1,36,12),(156,80000.00,2,37,12),(157,210000.00,2,38,13),(158,125000.00,2,39,13),(159,100000.00,1,40,13),(160,140000.00,1,41,14),(161,100000.00,2,42,14),(162,100000.00,1,43,14),(163,230000.00,3,44,15),(164,115000.00,2,45,15),(165,100000.00,1,46,15),(166,130000.00,2,47,16),(167,80000.00,2,48,16),(168,100000.00,1,49,16),(169,160000.00,2,50,17),(170,80000.00,2,1,17),(171,80000.00,1,3,17),(172,170000.00,2,4,18),(173,85000.00,2,5,18),(174,100000.00,1,6,18),(175,120000.00,2,7,19),(176,65000.00,2,8,19),(177,100000.00,1,9,19),(178,200000.00,2,10,20),(179,120000.00,2,11,20),(180,100000.00,1,12,20),(181,95000.00,1,3,21),(182,110000.00,2,1,21),(183,110000.00,1,5,22),(184,150000.00,3,4,22),(185,850000.00,1,7,23),(186,250000.00,2,6,23),(187,75000.00,4,11,24),(188,99000.00,1,10,25),(189,110000.00,1,1,26),(190,110000.00,1,5,27),(191,125000.00,5,8,27),(192,95000.00,2,9,27),(193,110000.00,1,1,28),(194,95000.00,27,3,29),(195,110000.00,7,1,29),(196,110000.00,1,1,30),(197,110000.00,2,1,31),(198,110000.00,2,1,32),(199,110000.00,3,1,33),(200,110000.00,13,1,34),(201,110000.00,1,1,35),(202,85000.00,1,2,36),(203,85000.00,1,2,37),(204,280000.00,6,50,38),(205,250000.00,3,6,39),(206,110000.00,20,1,40),(207,150000.00,1,4,41);
/*!40000 ALTER TABLE `order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `id` int NOT NULL AUTO_INCREMENT,
  `created_at` datetime(6) DEFAULT NULL,
  `total_amount` decimal(38,2) DEFAULT NULL,
  `user_id` int NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'PENDING',
  `receiver_name` varchar(255) DEFAULT NULL,
  `receiver_phone` varchar(255) DEFAULT NULL,
  `shipping_address` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FK32ql8ubntj5uh44ph9659tiih` (`user_id`),
  CONSTRAINT `FK32ql8ubntj5uh44ph9659tiih` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=42 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES (1,'2026-06-01 09:00:00.000000',450000.00,1,'COMPLETED','System Admin','0987654321','Hanoi, Vietnam'),(2,'2026-06-03 10:15:00.000000',320000.00,2,'COMPLETED','Duy Giang','0912345678','Hanoi, Vietnam'),(3,'2026-06-05 14:30:00.000000',580000.00,3,'COMPLETED','Nguyen Duy Giang','0933445566','Hanoi, Vietnam'),(4,'2026-06-08 11:20:00.000000',210000.00,1,'COMPLETED','System Admin','0987654321','Hanoi, Vietnam'),(5,'2026-06-10 16:45:00.000000',750000.00,2,'COMPLETED','Duy Giang','0912345678','Hanoi, Vietnam'),(6,'2026-06-12 08:50:00.000000',390000.00,3,'COMPLETED','Nguyen Duy Giang','0933445566','Hanoi, Vietnam'),(7,'2026-06-15 13:10:00.000000',620000.00,1,'COMPLETED','System Admin','0987654321','Hanoi, Vietnam'),(8,'2026-06-18 19:25:00.000000',280000.00,2,'COMPLETED','Duy Giang','0912345678','Hanoi, Vietnam'),(9,'2026-06-20 15:40:00.000000',890000.00,3,'COMPLETED','Nguyen Duy Giang','0933445566','Hanoi, Vietnam'),(10,'2026-06-22 10:00:00.000000',410000.00,1,'COMPLETED','System Admin','0987654321','Hanoi, Vietnam'),(11,'2026-06-25 12:30:00.000000',530000.00,2,'COMPLETED','Duy Giang','0912345678','Hanoi, Vietnam'),(12,'2026-06-28 17:15:00.000000',180000.00,3,'SHIPPING','Nguyen Duy Giang','0933445566','Hanoi, Vietnam'),(13,'2026-07-01 09:45:00.000000',670000.00,1,'SHIPPING','System Admin','0987654321','Hanoi, Vietnam'),(14,'2026-07-03 14:20:00.000000',340000.00,2,'SHIPPING','Duy Giang','0912345678','Hanoi, Vietnam'),(15,'2026-07-05 20:00:00.000000',920000.00,3,'SHIPPING','Nguyen Duy Giang','0933445566','Hanoi, Vietnam'),(16,'2026-07-08 11:30:00.000000',260000.00,1,'CONFIRMED','System Admin','0987654321','Hanoi, Vietnam'),(17,'2026-07-10 15:10:00.000000',480000.00,2,'CONFIRMED','Duy Giang','0912345678','Hanoi, Vietnam'),(18,'2026-07-12 18:35:00.000000',510000.00,3,'CONFIRMED','Nguyen Duy Giang','0933445566','Hanoi, Vietnam'),(19,'2026-07-15 08:25:00.000000',370000.00,1,'COMPLETED','System Admin','0987654321','Hanoi, Vietnam'),(20,'2026-07-18 16:50:00.000000',640000.00,2,'CANCELLED','Duy Giang','0912345678','Hanoi, Vietnam'),(21,'2026-07-22 17:00:54.729628',315000.00,1,'COMPLETED','System Admin','0987654321','Hanoi, Vietnam'),(22,'2026-07-22 17:02:46.021831',560000.00,1,'PENDING','System Admin','0987654321','Hanoi, Vietnam'),(23,'2026-07-22 17:03:19.305395',1350000.00,1,'PENDING','System Admin','0987654321','Hanoi, Vietnam'),(24,'2026-07-29 01:11:41.789524',300000.00,1,'PENDING','System Admin','0987654321','Hanoi, Vietnam'),(25,'2026-07-29 01:12:48.751451',99000.00,1,'PENDING','System Admin','0987654321','Hanoi, Vietnam'),(26,'2026-07-29 13:34:50.181225',110000.00,15,'PENDING','pham duy giang','0999888777','Hanoi, Vietnam'),(27,'2026-07-29 22:04:35.300285',925000.00,1,'PENDING','System Admin','0987654321','Hanoi, Vietnam'),(28,'2026-07-30 12:43:39.622951',110000.00,1,'PENDING','System Admin','0987654321','Hanoi, Vietnam'),(29,'2026-07-30 21:57:33.111388',3335000.00,1,'PENDING','System Admin','0987654321','Hanoi, Vietnam'),(30,'2026-07-30 22:02:30.020347',110000.00,15,'PENDING','pham duy giang','0999888777','Hanoi, Vietnam'),(31,'2026-08-01 16:54:44.178947',220000.00,16,'PENDING','Nguyen Van Giang','0987654321','Hanoi, Vietnam'),(32,'2026-08-01 17:06:30.009260',220000.00,16,'CANCELLED','Giang Test Verified','0987654321','Hanoi, Vietnam'),(33,'2026-08-01 17:09:56.346380',330000.00,1,'PENDING','duy giang','0999999999','duy giang'),(34,'2026-08-01 19:53:52.173186',1430000.00,18,'PENDING','nguyen van a','0999888777','nghia an , nam truc\n'),(35,'2026-08-01 23:11:47.314729',110000.00,1,'PENDING','nguyen van b','0999888777','so 19 nguyen du'),(36,'2026-08-01 23:14:11.965597',85000.00,1,'PENDING','nguyen van c','0999888777','so 1 nguyen du'),(37,'2026-08-01 23:34:11.197322',85000.00,1,'PENDING','System Admin','0987654321','24 nguyen trai'),(38,'2026-08-01 23:52:53.697222',1680000.00,1,'PENDING','System Admin','0987654321','24 nguyen van troi'),(39,'2026-08-01 23:55:48.566346',750000.00,15,'PENDING','pham duy giang','0999888777','so 24 nguyen trai'),(40,'2026-08-02 14:53:01.653081',2200000.00,1,'PENDING','System Admin','0987654321','23'),(41,'2026-08-02 16:33:09.927555',150000.00,15,'COMPLETED','pham duy giang','0999888777','duygiang');
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reviews`
--

DROP TABLE IF EXISTS `reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reviews` (
  `id` int NOT NULL AUTO_INCREMENT,
  `comment` varchar(255) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `rating` int NOT NULL,
  `book_id` int NOT NULL,
  `user_id` int NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_book` (`user_id`,`book_id`),
  UNIQUE KEY `UK8dwwvmbh89prx5sbwddb860tc` (`user_id`,`book_id`),
  KEY `FK6a9k6xvev80se5rreqvuqr7f9` (`book_id`),
  CONSTRAINT `FK6a9k6xvev80se5rreqvuqr7f9` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`),
  CONSTRAINT `FKcgy7qjc1r99dp117y9en6lxye` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=56 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reviews`
--

LOCK TABLES `reviews` WRITE;
/*!40000 ALTER TABLE `reviews` DISABLE KEYS */;
INSERT INTO `reviews` VALUES (1,'Sách rất hay, đóng gói cẩn thận!','2026-01-10 08:30:00.000000',5,1,1),(3,'Chất lượng giấy tuyệt vời, nội dung rất cuốn.','2026-01-12 14:20:00.000000',5,12,3),(4,'Bìa đẹp nhưng trình bày chưa thật sự bắt mắt.','2026-01-15 10:05:45.000000',4,3,1),(5,'Giao hàng nhanh, chưa đọc nên cho 5 sao trước.','2026-01-18 16:45:10.000000',5,20,2),(6,'Không hợp gu lắm nhưng kiến thức khá phong phú.','2026-01-20 11:30:00.000000',3,45,3),(7,'Cuốn sách đáng đọc nhất năm nay!','2026-01-22 19:10:05.000000',5,8,1),(8,'Tác giả viết rất dễ hiểu, ứng dụng được ngay.','2026-01-25 08:00:00.000000',5,54,2),(9,'Sách bị méo góc nhẹ khi giao đến.','2026-01-28 13:25:30.000000',2,17,3),(10,'Rất đáng tiền, nên mua mọi người nhé!','2026-02-01 15:40:00.000000',5,2,1),(11,'Hình minh họa đẹp, chất lượng in sắc nét.','2026-02-02 09:50:12.000000',4,33,2),(12,'Nội dung hơi lan man, không đúng kỳ vọng.','2026-02-04 18:05:00.000000',2,9,3),(13,'Đọc xong mở mang thêm nhiều tư duy mới.','2026-02-05 21:15:40.000000',5,15,1),(14,'Dịch thuật còn một vài chỗ chưa mượt lắm.','2026-02-08 10:10:00.000000',3,27,2),(15,'Tuyệt vời, sẽ tiếp tục ủng hộ shop.','2026-02-10 12:30:55.000000',5,41,3),(16,'Nội dung bình thường, không có gì quá nổi bật.','2026-02-12 17:00:00.000000',3,6,1),(17,'Một cuốn sách rất sâu sắc và thực tế.','2026-02-15 07:45:20.000000',5,50,2),(18,'Đặt mua tặng bạn, bạn mình rất thích.','2026-02-18 20:20:00.000000',5,11,3),(19,'Khá thất vọng vì sách bị trùng lặp ý nhiều.','2026-02-20 14:10:15.000000',1,24,1),(20,'Giá rẻ so với chất lượng kiến thức mang lại.','2026-02-22 16:35:00.000000',4,30,2),(21,'Sách có nhiều ví dụ thực tế rất dễ hình dung.','2026-02-25 09:25:00.000000',5,4,3),(22,'Đóng gói cẩn thận, cho 4 sao vì ship hơi lâu.','2026-02-28 11:50:40.000000',4,18,1),(23,'Tuyệt tác! Ai cũng nên đọc ít nhất 1 lần.','2026-03-01 15:00:00.000000',5,52,2),(24,'Chưa đọc xong nhưng thấy khá lôi cuốn.','2026-03-03 18:40:10.000000',4,39,3),(25,'Có một số lỗi chính tả nhỏ.','2026-03-05 13:15:00.000000',3,7,1),(26,'Nội dung logic, lập luận rất chặt chẽ.','2026-03-08 10:00:00.000000',5,22,2),(27,'Chất lượng vừa phải, phù hợp túi tiền.','2026-03-10 14:45:30.000000',4,14,3),(28,'Không như kỳ vọng, viết khá chung chung.','2026-03-12 19:30:00.000000',2,48,1),(29,'Kiến thức rất bổ ích cho người mới bắt đầu.','2026-03-15 08:20:15.000000',5,29,2),(30,'Sách đẹp, ship nhanh, nhân viên thân thiện.','2026-03-18 12:10:00.000000',5,36,3),(31,'Đọc giải trí khá tốt.','2026-03-20 16:00:00.000000',4,10,1),(32,'Rất ưng ý, đúng loại sách mình đang tìm.','2026-03-22 21:05:40.000000',5,43,2),(33,'Nội dung cũ, không có nhiều cập nhật mới.','2026-03-25 09:30:00.000000',2,19,3),(34,'Ấn tượng với cách trình bày của tác giả.','2026-03-28 15:15:20.000000',5,31,1),(35,'Giấy in hơi mỏng nhưng chấp nhận được.','2026-04-01 11:20:00.000000',3,53,2),(36,'Một cuốn sách đem lại nhiều cảm xúc.','2026-04-03 17:40:00.000000',5,25,3),(37,'Sách giao đúng như mô tả.','2026-04-05 13:00:00.000000',4,13,1),(38,'Học hỏi được nhiều mẹo hay từ cuốn sách này.','2026-04-08 10:50:10.000000',5,37,2),(39,'Không có gì đặc biệt.','2026-04-10 18:15:00.000000',3,2,3),(40,'Bìa sách hơi cũ nhưng nội dung vẫn ok.','2026-04-12 14:30:00.000000',4,21,1),(41,'Cực kỳ hài lòng!','2026-04-15 08:10:00.000000',5,46,2),(42,'Shop bọc chống sốc cẩn thận.','2026-04-18 20:00:00.000000',5,16,3),(43,'Đọc hơi buồn ngủ nhưng có nhiều số liệu hay.','2026-04-20 15:25:30.000000',3,35,1),(44,'Mua đợt sale nên giá rất hợp lý.','2026-04-22 12:40:00.000000',5,49,2),(45,'Sách hay, sẽ tìm thêm các tác phẩm khác của tác giả.','2026-04-25 09:05:15.000000',5,28,3),(46,'Có thể tham khảo thêm, không quá xuất sắc.','2026-04-28 17:30:00.000000',3,40,1),(47,'Hàng chuẩn chính hãng, sẽ quay lại mua tiếp.','2026-05-01 11:10:00.000000',5,5,2),(48,'Font chữ hơi nhỏ, đọc lâu hơi mỏi mắt.','2026-05-03 19:45:00.000000',3,26,3),(49,'Sách truyền cảm hứng rất tốt!','2026-05-05 14:00:00.000000',5,38,1),(50,'Đáng từng đồng bỏ ra.','2026-05-08 08:35:20.000000',5,44,2),(54,'du lieu test','2026-07-27 15:46:57.523964',4,50,1),(55,'khong tot','2026-08-01 23:40:32.190654',1,30,1);
/*!40000 ALTER TABLE `reviews` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `password` varchar(255) DEFAULT NULL,
  `role` varchar(255) DEFAULT NULL,
  `username` varchar(255) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `full_name` varchar(255) DEFAULT NULL,
  `phone` varchar(255) DEFAULT NULL,
  `enabled` bit(1) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKr43af9ap4edm43mmtq01oddj6` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'$2a$10$O3pp2a4bh/vnVRKPgjml3OKz8FZyGlfQQaU.E6fohu5jFnmHNjSC.','ADMIN','admin','admin@gmail.com','Toi la Admin','0987654320',_binary ''),(2,'$2a$10$zMR6J0xv2znRem3lWzLTw.Q.HQGEQW24fLbhAVBNsj64K9VBLGV3W','ADMIN','duygiang','duygiang@gmail.com','Duy Giang','0912345678',_binary ''),(3,'$2a$10$iFVk1dMtLIQWQzTAwqKtQeye9Y3lPov1BrgGBmtpJstgaohG3a6i6','USER','duygiang123','duygiang123@gmail.com','Nguyen Duy Giang','0933445566',_binary ''),(15,'$2a$10$saEjnQhVWvFNrhsaHCWaOOT/pfPGpR9unENtxXp3edlIOoDp8qIsG','USER','duygiang1001','giang@gmail.com','pham duy giang','0999888777',_binary ''),(16,'$2a$10$jA1IGooDub7anbfRqdYlB.Lc42TrxE7qBLuR6dyw9Zot6LxZcU/Pa','USER','giangtest123','giangtest123@gmail.com','Giang Test','0123456789',_binary ''),(17,'$2a$10$AMRMWapGKWrrsb7pCTeDiezK92JhRlZG3wH3eR55F0c8.D488GBEm','USER','testuser123','testuser123@example.com','Test User','0987654321',_binary ''),(18,'$2a$10$JtcLQr6xYhUKqNiRSJd7Ye44eRsLgKDRlx.2vygDdePTjFfcGXzd.','USER','giangloen123','giangloen@gmail.com','pham duy giang','0999888777',_binary ''),(19,'$2a$10$ZJTP4dN5Z/cxpz2ZS5vanOMEy8e3mnk8C/ABcF3C4otMH38g0A3D2','USER','admin1','giangxx@gmail.com','pham duy giang','0999888777',_binary '');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-08-02 18:48:27
