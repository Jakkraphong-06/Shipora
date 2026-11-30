# Shipora

Shipora เป็นแพลตฟอร์มจัดการร้านค้า คำสั่งซื้อ ลูกค้า และการจัดส่ง ออกแบบเป็นจุดเริ่มต้นที่สามารถพัฒนาฟีเจอร์และเชื่อมต่อบริการภายนอก เช่น API บริษัทขนส่ง ได้ในอนาคต

> **สถานะปัจจุบัน:** ระบบบันทึกบริษัทขนส่ง เลขพัสดุ สถานะ และประวัติการติดตามที่จัดเก็บในฐานข้อมูลได้แล้ว แต่ยังไม่ได้เชื่อมต่อ API ของบริษัทขนส่งเพื่อดึงสถานะอัตโนมัติ ส่วน API ติดตามพัสดุสาธารณะอ่านข้อมูลจากฐานข้อมูลของ Shipora และยังไม่แสดงชื่อหรือที่อยู่ผู้รับ

## ฟีเจอร์ปัจจุบัน

- สมัครสมาชิก เข้าสู่ระบบ และป้องกันหน้าสำหรับผู้ขายด้วยระบบยืนยันตัวตน
- สร้างและจัดการข้อมูลร้านค้า
- Dashboard สรุปข้อมูลและแสดงคำสั่งซื้อล่าสุด
- จัดการคำสั่งซื้อและข้อมูลผู้รับ
- จัดการข้อมูลลูกค้า เช่น ชื่อ เบอร์โทร อีเมล และที่อยู่
- บันทึกข้อมูลการจัดส่ง โดยระบุบริษัทขนส่งและเลขพัสดุ
- จัดเก็บสถานะและประวัติเหตุการณ์ติดตามพัสดุ
- สลับ Light Mode / Dark Mode และจดจำธีมที่เลือก
- API สาธารณะสำหรับตรวจสอบสถานะพัสดุจากข้อมูลในระบบ

## เทคโนโลยีและเครื่องมือ

### เทคโนโลยีหลัก

| ส่วน | เทคโนโลยี |
| --- | --- |
| Frontend | Angular 22, TypeScript, SCSS |
| Backend API | Node.js, Express 5 |
| ORM และ migrations | Prisma 7 |
| Database | MySQL-compatible database (ใช้ MariaDB adapter) |
| Authentication | JSON Web Token (JWT), bcrypt |
| Frontend tests | Vitest ผ่าน Angular CLI |
| Package manager | npm |

### เครื่องมือสำหรับพัฒนา

- Visual Studio Code สำหรับแก้ไขและตรวจสอบโค้ด
- Git สำหรับควบคุมเวอร์ชัน และ GitHub สำหรับเก็บหรือทำงานร่วมกันบน repository
- Browser Developer Tools สำหรับตรวจสอบหน้าเว็บและปัญหาฝั่ง Frontend
- Postman หรือ Insomnia สำหรับทดลองเรียก Backend API (ตัวเลือกเสริม ไม่ใช่ dependency ของโปรเจกต์)
- Copilot หรือ AI coding assistant สำหรับช่วยสำรวจและพัฒนาโค้ด โดยควรตรวจสอบผลลัพธ์และทดสอบก่อนนำไปใช้เสมอ

## โครงสร้างโปรเจกต์

```text
shipora/
├── src/                         # Angular application
│   ├── app/
│   │   ├── core/                # Services, guards, interceptors
│   │   ├── features/            # หน้าและฟีเจอร์ของระบบ
│   │   └── shared/              # Components ที่ใช้ร่วมกัน
│   └── styles.scss              # Global styles และธีม
├── server/                      # Express API และฐานข้อมูล
│   ├── config/                  # การเชื่อมต่อฐานข้อมูล
│   ├── controllers/             # จัดการ request/response
│   ├── middleware/              # Authentication middleware
│   ├── prisma/                  # Schema, migrations และ demo seeds
│   ├── routes/                  # API routes
│   └── server.js                # จุดเริ่มต้น Backend
├── angular.json
└── package.json
```

## ความต้องการก่อนเริ่ม

- Node.js และ npm เวอร์ชันที่รองรับ Angular 22
- MySQL หรือ MariaDB ที่เปิดใช้งานได้ในเครื่องหรือในสภาพแวดล้อมที่กำหนด
- Git (ถ้าต้องการ clone repository หรือทำงานร่วมกัน)

## ติดตั้งและเริ่มใช้งาน

### 1. ติดตั้ง Frontend

เปิด Terminal ที่โฟลเดอร์หลักของโปรเจกต์:

```bash
npm install
npm start
```

Angular development server จะเปิดที่ `http://localhost:4200`

### 2. เตรียมฐานข้อมูลและ Backend

สร้างฐานข้อมูล MySQL/MariaDB ชื่อ `shipora` และเตรียมผู้ใช้ฐานข้อมูลสำหรับโปรเจกต์ จากนั้นเปิด Terminal อีกหน้าต่าง:

```bash
cd server
npm install
```

สร้างไฟล์ `server/.env` โดยใช้ค่าของฐานข้อมูลในเครื่อง ห้ามนำไฟล์นี้หรือค่าลับจริงขึ้น Git:

```env
DATABASE_URL="mysql://shipora_user:CHANGE_ME@127.0.0.1:3306/shipora"
JWT_SECRET="replace-with-a-long-random-secret"
JWT_EXPIRES_IN="1d"
PORT=3000
```

แทน `shipora_user` และ `CHANGE_ME` ด้วยผู้ใช้และรหัสผ่านของฐานข้อมูลจริง หากรหัสผ่านมีอักขระพิเศษใน URL อาจต้อง URL-encode ก่อน

สร้าง Prisma Client และนำ migration ที่มีอยู่ไปใช้กับฐานข้อมูล:

```bash
npx prisma generate
npx prisma migrate deploy
```

จากนั้นเริ่ม Backend:

```bash
npm run dev
```

Backend API จะเปิดที่ `http://localhost:3000` โดย Frontend เรียก API ที่ `http://localhost:3000/api`

> ต้องเปิดทั้ง Frontend, Backend และฐานข้อมูลพร้อมกัน หน้าเว็บจึงจะเรียกข้อมูลจากระบบได้

## ข้อมูลตัวอย่างสำหรับทดสอบ

มีสคริปต์สร้างข้อมูลจำลองในฐานข้อมูล **ให้ใช้กับฐานข้อมูล local หรือฐานข้อมูลทดสอบเท่านั้น** สคริปต์ใช้ข้อมูลประจำชุดและอาจสร้างหรือปรับปรุงบัญชี/ร้านค้าทดสอบที่เกี่ยวข้อง

1. ใน `server/.env` ตั้งค่า `RUN_DEMO_SEED=true` และกำหนด `DEMO_TEST_PASSWORD` เป็นรหัสผ่านสำหรับบัญชีทดสอบ โดยต้องมีอย่างน้อย 8 ตัวอักษร
2. ใน Terminal ที่อยู่ใน `server/` เรียก:

   ```bash
   npm run seed:demo
   ```

   คำสั่งนี้สร้างหรือปรับปรุงบัญชีทดสอบ `test@shipora.com`, ร้านค้าตัวอย่าง และลูกค้าจำลอง 80 ราย

3. หากต้องการเพิ่มคำสั่งซื้อและพัสดุจำลอง ให้ตั้ง `RUN_DEMO_ORDER_SEED=true` แล้วเรียก:

   ```bash
   npm run seed:demo-orders
   ```

   ต้องสร้างข้อมูลลูกค้าจำลองก่อน คำสั่งนี้จึงจะทำงานได้

หลัง seed เสร็จ ให้เปลี่ยน `RUN_DEMO_SEED` และ `RUN_DEMO_ORDER_SEED` กลับเป็น `false` หรือเอาตัวแปรเหล่านี้ออกจาก `.env` เพื่อป้องกันการ seed โดยไม่ตั้งใจ อย่าใช้สคริปต์ seed กับข้อมูลจริง

## เส้นทางหน้าเว็บ

| URL | หน้า |
| --- | --- |
| `/` | หน้าเริ่มต้น |
| `/login` | เข้าสู่ระบบ |
| `/register` | สมัครสมาชิก |
| `/seller/dashboard` | Dashboard ผู้ขาย |
| `/seller/orders` | คำสั่งซื้อ |
| `/seller/customers` | ลูกค้า |
| `/seller/shipments` | พัสดุและข้อมูลจัดส่ง |
| `/seller/shop-settings` | ตั้งค่าร้านค้า |
| `/seller/create-shop` | สร้างร้านค้า |

หน้าผู้ขายต้องเข้าสู่ระบบก่อนใช้งาน

## API โดยสรุป

API ใช้ base URL `http://localhost:3000/api` รายการที่จัดการร้านค้า ลูกค้า คำสั่งซื้อ และพัสดุต้องส่ง JWT ตามที่ระบบกำหนด ยกเว้นเส้นทางสาธารณะและ health check

| Method | Path | รายละเอียด |
| --- | --- | --- |
| `GET` | `/health` | ตรวจสอบว่า API ทำงาน |
| `GET` | `/test-db` | ตรวจสอบการเชื่อมต่อฐานข้อมูล |
| `POST` | `/auth/register` | สมัครสมาชิก |
| `POST` | `/auth/login` | เข้าสู่ระบบ |
| `GET` | `/auth/me` | ดูข้อมูลผู้ใช้ปัจจุบัน |
| `GET`, `POST` | `/shops` | ดูหรือสร้างร้านค้าของผู้ใช้ |
| `GET`, `PUT`, `DELETE` | `/shops/:shopId` | ดู แก้ไข หรือลบร้านค้า |
| `GET`, `POST` | `/shops/:shopId/customers` | ดูหรือเพิ่มลูกค้า |
| `GET`, `PUT`, `DELETE` | `/shops/:shopId/customers/:customerId` | ดู แก้ไข หรือลูกค้ารายหนึ่ง |
| `GET`, `POST` | `/shops/:shopId/orders` | ดูหรือสร้างคำสั่งซื้อ |
| `GET`, `PUT`, `DELETE` | `/shops/:shopId/orders/:orderId` | ดู แก้ไข หรือลบคำสั่งซื้อ |
| `GET` | `/shops/:shopId/shipments` | ดูพัสดุทั้งหมดของร้าน |
| `GET`, `POST` | `/shops/:shopId/orders/:orderId/shipments` | ดูหรือเพิ่มพัสดุของคำสั่งซื้อ |
| `GET`, `PUT`, `DELETE` | `/shops/:shopId/orders/:orderId/shipments/:shipmentId` | ดู แก้ไข หรือลบข้อมูลพัสดุ |
| `GET`, `POST` | `/shops/:shopId/orders/:orderId/shipments/:shipmentId/tracking-events` | ดูหรือเพิ่มเหตุการณ์ติดตาม |
| `GET` | `/tracking/:trackingNumber` | ตรวจสถานะจากข้อมูลพัสดุใน Shipora โดยไม่ต้องเข้าสู่ระบบ |

API ติดตามพัสดุปัจจุบันคืนข้อมูลบริษัทขนส่ง เลขพัสดุ สถานะ และประวัติเหตุการณ์ที่บันทึกไว้ ยังไม่เรียก API บริษัทขนส่งโดยตรง

## ทดสอบและ Build

รัน Frontend tests:

```bash
npm test -- --watch=false
```

สร้าง production build:

```bash
npm run build
```

ผลลัพธ์ของ Frontend build จะอยู่ใน `dist/shipora`

## แนวทางต่อยอดในอนาคต

### เชื่อมต่อ API บริษัทขนส่ง

1. เลือกผู้ให้บริการและขอสิทธิ์ใช้งาน API ตามเงื่อนไขของบริษัทขนส่ง เช่น Flash Express, ไปรษณีย์ไทย, J&T หรือผู้ให้บริการที่ร้านค้าใช้งาน
2. ออกแบบส่วนเชื่อมต่อของแต่ละบริษัทให้แปลงข้อมูลกลับมาเป็นรูปแบบกลางเดียวกัน เช่น เลขพัสดุ สถานะ เวลา และจุดคัดแยก
3. เพิ่มการดึงสถานะด้วย webhook หรือการตรวจสอบเป็นระยะ แล้วบันทึกผลลง `Shipment` และ `TrackingEvent`
4. แสดงสถานะล่าสุดและไทม์ไลน์ในหน้า Shipments พร้อมรองรับข้อผิดพลาดและการลองส่งคำขอใหม่
5. เก็บ API keys ไว้ฝั่ง Backend ใน environment variables หรือ secret manager เท่านั้น ห้ามฝังไว้ใน Angular หรือ commit ลง repository

### พัฒนาข้อมูลผู้รับและการติดตาม

- เพิ่มข้อมูลที่อยู่จัดส่งในหน้าแสดงรายละเอียดคำสั่งซื้อ/พัสดุสำหรับผู้มีสิทธิ์
- หากต้องการให้หน้าติดตามสาธารณะแสดงชื่อผู้รับหรือที่อยู่ ควรออกแบบการปกปิดข้อมูลหรือยืนยันตัวตนเพิ่มเติมก่อน ไม่ควรเปิดเผยข้อมูลส่วนบุคคลจากเลขพัสดุเพียงอย่างเดียว
- เพิ่มหน้าติดตามพัสดุสำหรับลูกค้า พร้อมสถานะและประวัติที่อ่านง่ายบนมือถือ

### แนวทางอื่น ๆ

- เพิ่มระบบสินค้า สต็อก และเชื่อมรายการสินค้าเข้ากับคำสั่งซื้อ
- เพิ่มบทบาทสมาชิกและสิทธิ์การเข้าถึงร้านค้าให้ละเอียดขึ้น
- รองรับหลายร้านต่อผู้ใช้ พร้อมตัวเลือกสลับร้านใน Dashboard
- เพิ่มการเชื่อมต่อ Marketplace หรือระบบชำระเงิน
- เพิ่ม Backend tests และ end-to-end tests สำหรับ flow สำคัญ
- เพิ่ม CI/CD, logging, monitoring, backup และเอกสารการ deploy สำหรับ production

## แนวทางความปลอดภัยและการทำงานร่วมกัน

- อย่า commit `.env`, รหัสผ่าน, JWT secret, API keys หรือข้อมูลลูกค้าจริง
- ใช้ข้อมูลจำลองในการพัฒนาและทดสอบ
- จำกัด CORS และสิทธิ์ฐานข้อมูลให้เหมาะสมก่อน deploy
- ใช้ HTTPS และจัดการ secret ผ่านระบบจัดเก็บความลับของสภาพแวดล้อมที่ deploy
- ก่อนเพิ่มฟีเจอร์ ให้เพิ่มหรือปรับ tests และทดสอบทั้ง Frontend, API และฐานข้อมูลที่เกี่ยวข้อง
- ควรตรวจสอบสิทธิ์และขอบเขตข้อมูลทุกครั้งก่อนเปิด API สำหรับข้อมูลร้านค้า ลูกค้า หรือพัสดุ
