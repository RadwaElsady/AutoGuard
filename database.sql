
CREATE DATABASE IF NOT EXISTS autoguard
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE autoguard;

-- USER ACCOUNTS

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('owner', 'mechanic') NOT NULL
);

-- MECHANIC WORKSHOPS

CREATE TABLE IF NOT EXISTS workshops (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    name VARCHAR(150) NOT NULL,
    governorate VARCHAR(100) NOT NULL,
    service VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,

    FOREIGN KEY (user_id)
    REFERENCES users(id)
    ON DELETE CASCADE
);

-- ============================================================
-- VEHICLES AND THEIR RECORDS
-- Uses the exact column names referenced by the current PHP APIs.
-- CREATE TABLE IF NOT EXISTS does not erase existing data.
-- ============================================================

CREATE TABLE IF NOT EXISTS vehicles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    make VARCHAR(100) NOT NULL,
    model VARCHAR(100) NOT NULL,
    year INT NOT NULL,
    configuration VARCHAR(150) NOT NULL,
    plate VARCHAR(30) DEFAULT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS diagnostic_rules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    title_en VARCHAR(150) NOT NULL,
    title_ar VARCHAR(150) NOT NULL,
    keywords_en TEXT NOT NULL,
    keywords_ar TEXT NOT NULL,
    cause_en TEXT NOT NULL,
    cause_ar TEXT NOT NULL,
    reason_en TEXT NOT NULL,
    reason_ar TEXT NOT NULL,
    action_en TEXT NOT NULL,
    action_ar TEXT NOT NULL,
    warning_en TEXT NOT NULL,
    warning_ar TEXT NOT NULL,
    is_dangerous TINYINT(1) NOT NULL DEFAULT 0,
    guide_key VARCHAR(50) NOT NULL DEFAULT '',
    priority INT NOT NULL DEFAULT 0,
    is_active TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS diagnoses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    vehicle_id INT NOT NULL,
    rule_id INT NOT NULL,
    possible_cause TEXT NOT NULL,
    recommended_action TEXT NOT NULL,
    safety_warning TEXT NOT NULL,
    diagnosis_date DATETIME NOT NULL,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
    FOREIGN KEY (rule_id) REFERENCES diagnostic_rules(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS diagnosis_symptoms (
    id INT AUTO_INCREMENT PRIMARY KEY,
    diagnosis_id INT NOT NULL,
    symptom_code VARCHAR(100) NOT NULL,
    answer TEXT NOT NULL,
    FOREIGN KEY (diagnosis_id) REFERENCES diagnoses(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS maintenance_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    vehicle_id INT NOT NULL,
    service_type VARCHAR(60) NOT NULL,
    service_date DATE NOT NULL,
    cost DECIMAL(12,2) NOT NULL DEFAULT 0,
    next_date DATE DEFAULT NULL,
    notes TEXT,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
    INDEX ix_service_vehicle (vehicle_id, service_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- READ-ONLY REFERENCE CONTENT FOR SAFETY AND DIRECTORY
-- ============================================================

CREATE TABLE IF NOT EXISTS rescue_guides (
    id INT AUTO_INCREMENT PRIMARY KEY,
    guide_key VARCHAR(50) NOT NULL UNIQUE,
    title_en VARCHAR(150) NOT NULL,
    title_ar VARCHAR(150) NOT NULL,
    warning_en TEXT NOT NULL,
    warning_ar TEXT NOT NULL,
    steps_en TEXT NOT NULL,
    steps_ar TEXT NOT NULL,
    display_order INT NOT NULL DEFAULT 0,
    is_active TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS sample_workshops (
    id INT AUTO_INCREMENT PRIMARY KEY,
    demo_key VARCHAR(60) NOT NULL UNIQUE,
    name_en VARCHAR(150) NOT NULL,
    name_ar VARCHAR(150) NOT NULL,
    governorate VARCHAR(50) NOT NULL,
    service VARCHAR(150) NOT NULL,
    description_en TEXT NOT NULL,
    description_ar TEXT NOT NULL,
    phone VARCHAR(20) NOT NULL DEFAULT '',
    listing_type VARCHAR(20) NOT NULL DEFAULT 'sample',
    is_active TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- REFERENCE DIAGNOSIS RULES AND SAFETY GUIDES
-- INSERT IGNORE avoids duplicating rows with the same unique code.
-- ============================================================
INSERT IGNORE INTO diagnostic_rules(code,title_en,title_ar,keywords_en,keywords_ar,cause_en,cause_ar,reason_en,reason_ar,action_en,action_ar,warning_en,warning_ar,is_dangerous,guide_key,priority) VALUES('battery', 'Battery / Low Power', 'مشكلة محتملة في البطارية', '["rapid clicking", "clicking", "weak battery", "dead battery", "dim dashboard lights", "won’t start", "wont start"]', '["تكتكة", "بطارية ضعيفة", "البطارية فاضية", "نور التابلوه ضعيف", "مش بتدور"]', 'Weak battery or loose/corroded connections.', 'بطارية ضعيفة أو وصلات غير محكمة أو متآكلة.', 'Clicking and low illumination can occur with insufficient starting power.', 'التكتكة وضعف الإضاءة قد يشيران إلى نقص الطاقة.', 'Test battery charge, terminals and starting circuit before replacing parts.', 'افحص شحن البطارية والتوصيلات ودائرة التشغيل قبل تغيير القطع.', '', '', 0, '', 10);

INSERT IGNORE INTO diagnostic_rules(code,title_en,title_ar,keywords_en,keywords_ar,cause_en,cause_ar,reason_en,reason_ar,action_en,action_ar,warning_en,warning_ar,is_dangerous,guide_key,priority) VALUES('starter', 'Starting Circuit', 'دائرة تشغيل المحرك', '["single click", "starter motor", "starter failure", "engine does not crank", "no crank"]', '["تكة واحدة", "المارش", "السلف", "المحرك مش بيلف"]', 'Starter circuit or connections may be faulty.', 'ممكن يكون في عطل بدائرة التشغيل أو التوصيلات.', 'A single click without cranking can involve the starter circuit.', 'التكة الواحدة بدون دوران قد ترتبط بدائرة التشغيل.', 'Have a technician test battery voltage and starter wiring.', 'اطلب من فني فحص فولت البطارية والأسلاك والمارش.', '', '', 0, '', 9);

INSERT IGNORE INTO diagnostic_rules(code,title_en,title_ar,keywords_en,keywords_ar,cause_en,cause_ar,reason_en,reason_ar,action_en,action_ar,warning_en,warning_ar,is_dangerous,guide_key,priority) VALUES('overheating', 'Engine Overheating', 'سخونة المحرك', '["overheating", "high temperature", "temperature warning", "temperature gauge high"]', '["سخونة المحرك", "العربية بتسخن", "مؤشر الحرارة عالي", "لمبة الحرارة"]', 'A cooling system issue may be raising engine temperature.', 'ممكن يوجد خلل في نظام التبريد.', 'A high temperature warning indicates overheating risk.', 'ارتفاع مؤشر الحرارة قد يشير لخطر السخونة.', 'Stop safely, turn off the engine, let it cool and seek inspection.', 'قف بأمان واطفئ المحرك واتركه يبرد واطلب فحصًا.', 'Do not open a hot radiator or coolant cap.', 'لا تفتح غطاء الردياتير أو سائل التبريد وهو ساخن.', 1, 'overheat', 90);

INSERT IGNORE INTO diagnostic_rules(code,title_en,title_ar,keywords_en,keywords_ar,cause_en,cause_ar,reason_en,reason_ar,action_en,action_ar,warning_en,warning_ar,is_dangerous,guide_key,priority) VALUES('smoke', 'Smoke / Fire Risk', 'دخان أو خطر حريق', '["smoke", "burning smell", "flames", "car on fire", "engine fire"]', '["دخان", "ريحة شياط", "رائحة حريق", "حريق", "نار في العربية"]', 'Smoke or burning may be an electrical fault, overheating or fire.', 'الدخان أو الحريق قد يرجع لمشكلة كهربائية أو سخونة شديدة.', 'Smoke or fire is safety critical.', 'الدخان أو الحريق يمثل خطرًا مباشرًا.', 'Stop safely, evacuate, keep away and contact emergency services.', 'قف بأمان وأخرج الجميع وابتعد واطلب الطوارئ.', 'Do not continue driving or open a hood when a fire is suspected.', 'لا تستكمل القيادة ولا تفتح الكبوت عند الاشتباه في حريق.', 1, 'smoke', 100);

INSERT IGNORE INTO diagnostic_rules(code,title_en,title_ar,keywords_en,keywords_ar,cause_en,cause_ar,reason_en,reason_ar,action_en,action_ar,warning_en,warning_ar,is_dangerous,guide_key,priority) VALUES('brakes', 'Brake Warning', 'مشكلة في الفرامل', '["weak brakes", "brake failure", "brakes not working", "soft brake pedal", "brake warning"]', '["الفرامل ضعيفة", "الفرامل مش شغالة", "الفرامل مش بتمسك", "لمبة الفرامل"]', 'A brake hydraulic or mechanical problem is possible.', 'ممكن توجد مشكلة هيدروليكية أو ميكانيكية في الفرامل.', 'Weak or abnormal braking is a critical safety symptom.', 'ضعف استجابة الفرامل مشكلة أمان خطيرة.', 'Slow down carefully, stop safely and arrange recovery or professional help.', 'قلل السرعة بحذر وقف بأمان واطلب مساعدة متخصصة.', 'Do not continue driving with suspected brake failure.', 'لا تستكمل القيادة مع الاشتباه في فشل الفرامل.', 1, 'brakes', 95);

INSERT IGNORE INTO diagnostic_rules(code,title_en,title_ar,keywords_en,keywords_ar,cause_en,cause_ar,reason_en,reason_ar,action_en,action_ar,warning_en,warning_ar,is_dangerous,guide_key,priority) VALUES('tire', 'Tire Damage', 'مشكلة في الإطار', '["flat tire", "flat tyre", "tire puncture", "damaged tire", "low tire pressure", "tire blowout"]', '["كاوتش نايم", "بنشر", "فردة نايمة", "الكاوتش اتقطع", "ضغط الكاوتش قليل"]', 'Tire damage or lost air pressure is possible.', 'ممكن يكون الإطار تالف أو فاقد الهواء.', 'A flat or damaged tire affects control.', 'الإطار التالف قد يؤثر على التحكم.', 'Reduce speed smoothly, stop safely and request tire service.', 'قلل السرعة تدريجيًا وقف بأمان واطلب مساعدة للإطار.', 'Do not drive on a flat or severely damaged tire.', 'لا تقُد على إطار فارغ أو شديد التلف.', 1, 'tire', 80);

INSERT IGNORE INTO diagnostic_rules(code,title_en,title_ar,keywords_en,keywords_ar,cause_en,cause_ar,reason_en,reason_ar,action_en,action_ar,warning_en,warning_ar,is_dangerous,guide_key,priority) VALUES('charging', 'Charging Circuit', 'دائرة الشحن', '["battery warning light", "charging warning", "alternator problem", "battery light on"]', '["لمبة البطارية منورة", "لمبة الشحن", "الدينامو", "تحذير الشحن"]', 'Alternator or charging system fault is possible.', 'ممكن يكون في خلل بالدينامو أو دائرة الشحن.', 'The charging warning while driving needs inspection.', 'لمبة الشحن أثناء القيادة تحتاج فحصًا.', 'Stop safely and request charging system inspection.', 'قف بأمان واطلب فحص دائرة الشحن.', 'The engine may stop when battery power is depleted.', 'قد يتوقف المحرك عند نفاد شحن البطارية.', 1, '', 70);

INSERT IGNORE INTO diagnostic_rules(code,title_en,title_ar,keywords_en,keywords_ar,cause_en,cause_ar,reason_en,reason_ar,action_en,action_ar,warning_en,warning_ar,is_dangerous,guide_key,priority) VALUES('noise', 'Unusual Mechanical Noise', 'صوت ميكانيكي غير معتاد', '["engine knocking", "rattling noise", "metallic knocking", "unusual engine noise", "knocking sound"]', '["صوت خبط", "صوت طقطقة", "صوت غريب في المحرك", "خبط في الموتور"]', 'A worn or loose component may be present;

INSERT IGNORE INTO rescue_guides(guide_key,title_en,title_ar,warning_en,warning_ar,steps_en,steps_ar,display_order) VALUES('smoke','Smoke or Fire','دخان أو حريق','Possible immediate fire hazard.','احتمال خطر حريق فوري.','["Stop safely and switch off the engine.", "Evacuate everyone and stay clear of traffic.", "Call local emergency responders. Do not open the hood or return to the vehicle."]','["قف بأمان وأطفئ المحرك.", "أخرج الجميع وابتعد عن الطريق.", "اتصل بالطوارئ ولا تفتح الكبوت ولا تعد للعربية."]',0);

INSERT IGNORE INTO rescue_guides(guide_key,title_en,title_ar,warning_en,warning_ar,steps_en,steps_ar,display_order) VALUES('brakes','Brake Failure','فشل الفرامل','Brake problems can make driving unsafe.','مشاكل الفرامل قد تجعل القيادة خطيرة.','["Reduce speed carefully and stop in a safe place.", "Do not continue driving after stopping.", "Request towing or professional assistance."]','["قلل السرعة بحذر وقف في مكان آمن.", "بعد التوقف متكملش قيادة.", "اطلب سحب العربية أو مساعدة فني."]',1);

INSERT IGNORE INTO rescue_guides(guide_key,title_en,title_ar,warning_en,warning_ar,steps_en,steps_ar,display_order) VALUES('overheat','Engine Overheating','ارتفاع حرارة المحرك','Hot coolant and steam can cause burns.','المياه الساخنة والبخار قد يسببان حروقًا.','["Stop safely, turn off the engine.", "Do not open radiator or coolant caps while hot.", "Arrange professional inspection before continuing."]','["قف بأمان وأطفئ المحرك.", "لا تفتح غطاء الردياتير وهو ساخن.", "اطلب فحصًا متخصصًا قبل استكمال القيادة."]',2);

INSERT IGNORE INTO rescue_guides(guide_key,title_en,title_ar,warning_en,warning_ar,steps_en,steps_ar,display_order) VALUES('tire','Flat or Damaged Tire','كاوتش نايم أو تالف','Damaged tires compromise control.','الإطار التالف يؤثر على التحكم.','["Ease off the accelerator and reduce speed gradually.", "Stop away from moving traffic.", "Request tire or roadside assistance."]','["ارفع رجلك من البنزين وقلل السرعة تدريجيًا.", "قف بعيدًا عن المرور.", "اطلب مساعدة للإطار."]',3);

INSERT IGNORE INTO rescue_guides(guide_key,title_en,title_ar,warning_en,warning_ar,steps_en,steps_ar,display_order) VALUES('battery','Battery Problem','مشكلة البطارية','Electrical components can be hazardous.','أجزاء الكهرباء ممكن تكون خطيرة.','["Stop in a safe place.", "Do not handle exposed wires or damaged batteries.", "Seek a qualified technician."]','["قف في مكان آمن.", "متلمسش أسلاك مكشوفة أو بطارية تالفة.", "اطلب فني متخصص."]',4);

INSERT IGNORE INTO rescue_guides(guide_key,title_en,title_ar,warning_en,warning_ar,steps_en,steps_ar,display_order) VALUES('breakdown','Roadside Breakdown','تعطل على الطريق','Stopping near traffic is dangerous.','الوقوف قرب حركة المرور خطر.','["Stop in a safe location if possible.", "Use hazard lights where appropriate and move away from traffic if safe.", "Call roadside assistance."]','["قف في مكان آمن لو ممكن.", "شغل الانتظار وابتعد عن الطريق لو آمن.", "اطلب مساعدة الطريق."]',5);

-- Demonstration-only entries: no invented working phone numbers.
-- Existing public workshop rows in your MySQL database are untouched.
INSERT IGNORE INTO sample_workshops
(demo_key, name_en, name_ar, governorate, service, description_en, description_ar, phone, listing_type)
VALUES
('demo-cairo', 'Demo General Workshop', 'ورشة تجريبية للصيانة العامة', 'cairo', 'general', 'Fictional sample for project demonstration. Not a verified business.', 'بيانات تجريبية فقط وليست ورشة موثقة.', '', 'sample'),
('demo-giza', 'Demo Brake Workshop', 'ورشة تجريبية للفرامل', 'giza', 'brakes', 'Fictional sample for project demonstration. Not a verified business.', 'بيانات تجريبية فقط وليست ورشة موثقة.', '', 'sample'),
('demo-sharqia', 'Demo Tire Workshop', 'ورشة تجريبية للإطارات', 'sharqia', 'tires', 'Fictional sample for project demonstration. Not a verified business.', 'بيانات تجريبية فقط وليست ورشة موثقة.', '', 'sample'),
('demo-alex', 'Demo Electrical Workshop', 'ورشة تجريبية للكهرباء', 'alexandria', 'electrical', 'Fictional sample for project demonstration. Not a verified business.', 'بيانات تجريبية فقط وليست ورشة موثقة.', '', 'sample');
